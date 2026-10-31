import uuid
import hashlib
import json
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from django.db import transaction

from core.models import Participant, SupplyChainRule
from .models import Product, Batch, Transfer, ParticipantInventory, TraceabilityEvent, FarmerFieldRecord
from .serializers import (
    ProductSerializer, BatchSerializer, TransferSerializer,
    ParticipantInventorySerializer, TraceabilityEventSerializer, FarmerFieldRecordSerializer
)


def _make_event_id():
    return f"EVT-{uuid.uuid4().hex[:12].upper()}"


def _make_hash(batch_id, actor_id, event_type, timestamp_str):
    raw = f"{batch_id}|{actor_id}|{event_type}|{timestamp_str}"
    return hashlib.sha256(raw.encode()).hexdigest()


def _create_trace_event(batch, transfer, event_type, actor, target=None, quantity=0, location='', metadata=None):
    now = timezone.now()
    event = TraceabilityEvent.objects.create(
        event_id=_make_event_id(),
        batch=batch,
        transfer=transfer,
        event_type=event_type,
        actor_id=actor.participant_id,
        actor_name=actor.full_name,
        actor_role=actor.participant_type,
        target_id=target.participant_id if target else '',
        target_name=target.full_name if target else '',
        target_role=target.participant_type if target else '',
        quantity=quantity,
        unit=batch.unit,
        location=location or actor.city,
        timestamp=now,
        verification_hash=_make_hash(batch.batch_id, actor.participant_id, event_type, now.isoformat()),
        metadata=metadata or {}
    )
    return event


class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all().order_by('-created_at')
    serializer_class = ProductSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        manufacturer_id = self.request.query_params.get('manufacturer_id')
        if manufacturer_id:
            qs = qs.filter(manufacturer_name__icontains=manufacturer_id)
        return qs


class BatchViewSet(viewsets.ModelViewSet):
    queryset = Batch.objects.select_related('product', 'manufacturer').all()
    serializer_class = BatchSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        manufacturer_id = self.request.query_params.get('manufacturer_id')
        product_id = self.request.query_params.get('product_id')
        qc_status = self.request.query_params.get('qc_status')
        if manufacturer_id:
            qs = qs.filter(manufacturer__participant_id=manufacturer_id)
        if product_id:
            qs = qs.filter(product__product_id=product_id)
        if qc_status:
            qs = qs.filter(qc_status=qc_status)
        return qs

    def create(self, request, *args, **kwargs):
        data = request.data
        product_id = data.get('product_id') or data.get('product')
        manufacturer_id = data.get('manufacturer_id') or data.get('manufacturer')

        try:
            product = Product.objects.get(product_id=product_id)
        except Product.DoesNotExist:
            return Response({'error': f'Product {product_id} not found.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            manufacturer = Participant.objects.get(participant_id=manufacturer_id, participant_type='manufacturer')
        except Participant.DoesNotExist:
            return Response({'error': f'Manufacturer {manufacturer_id} not found or not a manufacturer.'}, status=status.HTTP_400_BAD_REQUEST)

        qty = int(data.get('initial_quantity', 0))
        batch = Batch.objects.create(
            batch_id=data['batch_id'],
            product=product,
            product_name=product.product_name,
            product_code=product.product_code,
            manufacturer=manufacturer,
            manufacturing_location=data.get('manufacturing_location', manufacturer.city),
            production_date=data['production_date'],
            expiry_date=data['expiry_date'],
            initial_quantity=qty,
            current_quantity=qty,
            unit=data.get('unit', 'Bags'),
            qc_status='PENDING',
            qr_code_payload=json.dumps({
                'batch_id': data['batch_id'],
                'product': product.product_name,
                'manufacturer': manufacturer.organization_name,
                'trace_url': f"/trace/{data['batch_id']}"
            })
        )

        # Bootstrap manufacturer inventory
        ParticipantInventory.objects.get_or_create(
            participant=manufacturer,
            batch=batch,
            defaults={
                'product_id': product.product_id,
                'product_name': product.product_name,
                'unit': batch.unit,
                'available_quantity': qty,
                'received_quantity': qty,
                'dispatched_quantity': 0,
            }
        )

        # Traceability event
        _create_trace_event(
            batch=batch, transfer=None, event_type='BATCH_CREATED',
            actor=manufacturer, quantity=qty,
            location=batch.manufacturing_location,
            metadata={'product_code': product.product_code}
        )

        return Response(BatchSerializer(batch).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'])
    def update_qc(self, request, pk=None):
        batch = self.get_object()
        new_status = request.data.get('qc_status', '').upper()
        remarks = request.data.get('qc_report_remarks', '')
        tested_by = request.data.get('qc_tested_by', '')
        actor_id = request.data.get('actor_id', '')

        if new_status not in ['PENDING', 'PASSED', 'FAILED']:
            return Response({'error': 'qc_status must be PENDING, PASSED, or FAILED.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            actor = Participant.objects.get(participant_id=actor_id)
            if actor.participant_type not in ['manufacturer', 'super_admin']:
                return Response({'error': 'Only manufacturer or admin can update QC status.'}, status=status.HTTP_403_FORBIDDEN)
        except Participant.DoesNotExist:
            return Response({'error': 'Actor not found.'}, status=status.HTTP_404_NOT_FOUND)

        batch.qc_status = new_status
        batch.qc_report_remarks = remarks
        batch.qc_tested_by = tested_by
        batch.qc_test_date = timezone.now()
        batch.save()

        _create_trace_event(
            batch=batch, transfer=None, event_type=f'QC_{new_status}',
            actor=actor, quantity=batch.current_quantity,
            metadata={'remarks': remarks, 'tested_by': tested_by}
        )

        return Response(BatchSerializer(batch).data)

    @action(detail=True, methods=['get'])
    def public_trace(self, request, pk=None):
        """Public endpoint: returns batch + traceability events (no private participant details)."""
        batch = self.get_object()
        events = TraceabilityEvent.objects.filter(batch=batch).order_by('timestamp')
        return Response({
            'batch_id': batch.batch_id,
            'product_name': batch.product_name,
            'product_code': batch.product_code,
            'manufacturing_location': batch.manufacturing_location,
            'production_date': batch.production_date,
            'expiry_date': batch.expiry_date,
            'unit': batch.unit,
            'qc_status': batch.qc_status,
            'manufacturer_name': batch.manufacturer.organization_name,
            'created_at': batch.created_at,
            'events': TraceabilityEventSerializer(events, many=True).data
        })


class TransferViewSet(viewsets.ModelViewSet):
    queryset = Transfer.objects.select_related('batch', 'sender', 'receiver').all()
    serializer_class = TransferSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        sender_id = self.request.query_params.get('sender_id')
        receiver_id = self.request.query_params.get('receiver_id')
        batch_id = self.request.query_params.get('batch_id')
        transfer_status = self.request.query_params.get('status')
        participant_id = self.request.query_params.get('participant_id')

        if participant_id:
            from django.db.models import Q
            qs = qs.filter(Q(sender__participant_id=participant_id) | Q(receiver__participant_id=participant_id))
        if sender_id:
            qs = qs.filter(sender__participant_id=sender_id)
        if receiver_id:
            qs = qs.filter(receiver__participant_id=receiver_id)
        if batch_id:
            qs = qs.filter(batch__batch_id=batch_id)
        if transfer_status:
            qs = qs.filter(status=transfer_status)
        return qs

    @action(detail=False, methods=['post'])
    def dispatch_stock(self, request):
        data = request.data
        batch_id = data.get('batch_id')
        sender_id = data.get('sender_id')
        receiver_id = data.get('receiver_id')
        qty = int(data.get('quantity', 0))

        if qty <= 0:
            return Response({'error': 'Dispatch quantity must be greater than zero.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            batch = Batch.objects.get(batch_id=batch_id)
        except Batch.DoesNotExist:
            return Response({'error': f'Batch {batch_id} not found.'}, status=status.HTTP_404_NOT_FOUND)

        if batch.qc_status != 'PASSED':
            return Response({'error': f'Batch QC status is {batch.qc_status}. Only PASSED batches can be dispatched.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            sender = Participant.objects.get(participant_id=sender_id)
        except Participant.DoesNotExist:
            return Response({'error': f'Sender {sender_id} not found.'}, status=status.HTTP_404_NOT_FOUND)

        try:
            receiver = Participant.objects.get(participant_id=receiver_id)
        except Participant.DoesNotExist:
            return Response({'error': f'Receiver {receiver_id} not found.'}, status=status.HTTP_404_NOT_FOUND)

        if sender.account_status != 'verified':
            return Response({'error': 'Sender account is not verified.'}, status=status.HTTP_403_FORBIDDEN)
        if receiver.account_status != 'verified':
            return Response({'error': 'Receiver account is not verified.'}, status=status.HTTP_403_FORBIDDEN)

        # Check supply chain rule
        rule_allowed = SupplyChainRule.objects.filter(
            sender_type=sender.participant_type,
            receiver_type=receiver.participant_type,
            is_allowed=True
        ).exists()
        if not rule_allowed:
            return Response({
                'error': f'Transfer from {sender.participant_type} to {receiver.participant_type} is not permitted by supply chain rules.'
            }, status=status.HTTP_403_FORBIDDEN)

        with transaction.atomic():
            # Check and lock sender inventory
            try:
                sender_inv = ParticipantInventory.objects.select_for_update().get(
                    participant=sender, batch=batch
                )
            except ParticipantInventory.DoesNotExist:
                return Response({'error': 'Sender has no inventory for this batch.'}, status=status.HTTP_400_BAD_REQUEST)

            if sender_inv.available_quantity < qty:
                return Response({
                    'error': f'Insufficient inventory. Available: {sender_inv.available_quantity} {batch.unit}, Requested: {qty}.'
                }, status=status.HTTP_400_BAD_REQUEST)

            # Deduct from sender
            sender_inv.available_quantity -= qty
            sender_inv.dispatched_quantity += qty
            sender_inv.save()

            transfer_id = f"TXN-{uuid.uuid4().hex[:10].upper()}"
            transfer = Transfer.objects.create(
                transfer_id=transfer_id,
                batch=batch,
                product_id=batch.product.product_id,
                product_name=batch.product_name,
                sender=sender,
                sender_name=sender.full_name,
                sender_type=sender.participant_type,
                receiver=receiver,
                receiver_name=receiver.full_name,
                receiver_type=receiver.participant_type,
                dispatched_quantity=qty,
                unit=batch.unit,
                status='DISPATCHED',
                shipment_vehicle_no=data.get('shipment_vehicle_no', ''),
                driver_name=data.get('driver_name', ''),
                driver_phone=data.get('driver_phone', ''),
                notes=data.get('notes', ''),
            )

            _create_trace_event(
                batch=batch, transfer=transfer, event_type='DISPATCHED',
                actor=sender, target=receiver, quantity=qty,
                location=sender.city,
                metadata={'transfer_id': transfer_id, 'vehicle': data.get('shipment_vehicle_no', '')}
            )

        return Response(TransferSerializer(transfer).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'])
    def receive_stock(self, request, pk=None):
        transfer = self.get_object()
        receiver_id = request.data.get('receiver_id')
        received_qty = request.data.get('received_quantity')

        # Validate status
        if transfer.status != 'DISPATCHED':
            return Response({'error': f'Transfer is already {transfer.status}. Cannot receive.'}, status=status.HTTP_400_BAD_REQUEST)

        # Validate intended receiver
        if transfer.receiver.participant_id != receiver_id:
            return Response({
                'error': 'You are not the intended recipient of this transfer. Only the designated receiver can accept stock.'
            }, status=status.HTTP_403_FORBIDDEN)

        try:
            receiver = Participant.objects.get(participant_id=receiver_id)
        except Participant.DoesNotExist:
            return Response({'error': 'Receiver not found.'}, status=status.HTTP_404_NOT_FOUND)

        actual_qty = int(received_qty) if received_qty is not None else transfer.dispatched_quantity

        with transaction.atomic():
            transfer.status = 'RECEIVED'
            transfer.received_quantity = actual_qty
            transfer.received_at = timezone.now()
            transfer.save()

            # Update receiver inventory
            inv, created = ParticipantInventory.objects.select_for_update().get_or_create(
                participant=receiver,
                batch=transfer.batch,
                defaults={
                    'product_id': transfer.product_id,
                    'product_name': transfer.product_name,
                    'unit': transfer.unit,
                    'available_quantity': 0,
                    'received_quantity': 0,
                    'dispatched_quantity': 0,
                }
            )
            inv.available_quantity += actual_qty
            inv.received_quantity += actual_qty
            inv.save()

            _create_trace_event(
                batch=transfer.batch, transfer=transfer, event_type='RECEIVED',
                actor=receiver, target=transfer.sender, quantity=actual_qty,
                location=receiver.city,
                metadata={'transfer_id': transfer.transfer_id, 'original_qty': transfer.dispatched_quantity}
            )

        return Response(TransferSerializer(transfer).data)

    @action(detail=True, methods=['post'])
    def reject_stock(self, request, pk=None):
        transfer = self.get_object()
        receiver_id = request.data.get('receiver_id')
        reason = request.data.get('reason', '')

        if transfer.status != 'DISPATCHED':
            return Response({'error': f'Transfer is {transfer.status}. Cannot reject.'}, status=status.HTTP_400_BAD_REQUEST)

        if transfer.receiver.participant_id != receiver_id:
            return Response({'error': 'Only the intended receiver can reject this transfer.'}, status=status.HTTP_403_FORBIDDEN)

        try:
            receiver = Participant.objects.get(participant_id=receiver_id)
        except Participant.DoesNotExist:
            return Response({'error': 'Receiver not found.'}, status=status.HTTP_404_NOT_FOUND)

        with transaction.atomic():
            transfer.status = 'REJECTED'
            transfer.rejected_at = timezone.now()
            transfer.rejection_reason = reason
            transfer.save()

            # Restore sender inventory
            try:
                sender_inv = ParticipantInventory.objects.select_for_update().get(
                    participant=transfer.sender, batch=transfer.batch
                )
                sender_inv.available_quantity += transfer.dispatched_quantity
                sender_inv.dispatched_quantity -= transfer.dispatched_quantity
                sender_inv.save()
            except ParticipantInventory.DoesNotExist:
                pass

            _create_trace_event(
                batch=transfer.batch, transfer=transfer, event_type='REJECTED',
                actor=receiver, target=transfer.sender, quantity=transfer.dispatched_quantity,
                location=receiver.city,
                metadata={'reason': reason, 'transfer_id': transfer.transfer_id}
            )

        return Response(TransferSerializer(transfer).data)


class ParticipantInventoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = ParticipantInventory.objects.select_related('participant', 'batch').all()
    serializer_class = ParticipantInventorySerializer

    def get_queryset(self):
        qs = super().get_queryset()
        participant_id = self.request.query_params.get('participant_id')
        batch_id = self.request.query_params.get('batch_id')
        if participant_id:
            qs = qs.filter(participant__participant_id=participant_id)
        if batch_id:
            qs = qs.filter(batch__batch_id=batch_id)
        return qs


class TraceabilityEventViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = TraceabilityEvent.objects.select_related('batch', 'transfer').all()
    serializer_class = TraceabilityEventSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        batch_id = self.request.query_params.get('batch_id')
        actor_id = self.request.query_params.get('actor_id')
        if batch_id:
            qs = qs.filter(batch__batch_id=batch_id)
        if actor_id:
            qs = qs.filter(actor_id=actor_id)
        return qs.order_by('timestamp')


class FarmerFieldRecordViewSet(viewsets.ModelViewSet):
    queryset = FarmerFieldRecord.objects.select_related('farmer', 'batch').all()
    serializer_class = FarmerFieldRecordSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        farmer_id = self.request.query_params.get('farmer_id')
        batch_id = self.request.query_params.get('batch_id')
        if farmer_id:
            qs = qs.filter(farmer__participant_id=farmer_id)
        if batch_id:
            qs = qs.filter(batch__batch_id=batch_id)
        return qs

    def create(self, request, *args, **kwargs):
        data = request.data
        farmer_id = data.get('farmer_id')
        batch_id = data.get('batch_id')

        try:
            farmer = Participant.objects.get(participant_id=farmer_id, participant_type='farmer')
        except Participant.DoesNotExist:
            return Response({'error': 'Farmer not found.'}, status=status.HTTP_404_NOT_FOUND)

        try:
            batch = Batch.objects.get(batch_id=batch_id)
        except Batch.DoesNotExist:
            return Response({'error': 'Batch not found.'}, status=status.HTTP_404_NOT_FOUND)

        record = FarmerFieldRecord.objects.create(
            record_id=f"FRR-{uuid.uuid4().hex[:10].upper()}",
            farmer=farmer,
            farmer_name=farmer.full_name,
            batch=batch,
            product_name=batch.product_name,
            dealer_name=data.get('dealer_name', ''),
            dealer_id=data.get('dealer_id', ''),
            purchase_quantity=int(data.get('purchase_quantity', 0)),
            unit=data.get('unit', batch.unit),
            purchase_date=data.get('purchase_date', timezone.now().date()),
            crop_type=data.get('crop_type', ''),
            field_area_acres=data.get('field_area_acres'),
            application_method=data.get('application_method', ''),
            notes=data.get('notes', '')
        )

        _create_trace_event(
            batch=batch, transfer=None, event_type='FARMER_RECEIVED',
            actor=farmer, quantity=record.purchase_quantity,
            location=farmer.city,
            metadata={'record_id': record.record_id, 'crop_type': record.crop_type}
        )

        return Response(FarmerFieldRecordSerializer(record).data, status=status.HTTP_201_CREATED)
