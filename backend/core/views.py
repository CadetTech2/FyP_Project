from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from .models import IntermediaryType, SupplyChainRule, Participant
from .serializers import IntermediaryTypeSerializer, SupplyChainRuleSerializer, ParticipantSerializer


class IntermediaryTypeViewSet(viewsets.ModelViewSet):
    queryset = IntermediaryType.objects.all()
    serializer_class = IntermediaryTypeSerializer

    @action(detail=True, methods=['post'])
    def toggle_active(self, request, pk=None):
        item = self.get_object()
        item.is_active = not item.is_active
        item.save()
        return Response(self.get_serializer(item).data)


class SupplyChainRuleViewSet(viewsets.ModelViewSet):
    queryset = SupplyChainRule.objects.all()
    serializer_class = SupplyChainRuleSerializer

    @action(detail=False, methods=['post'])
    def update_rule(self, request):
        sender_type = request.data.get('sender_type')
        receiver_type = request.data.get('receiver_type')
        is_allowed = request.data.get('is_allowed', True)
        notes = request.data.get('notes', '')

        rule_id = f"rule-{sender_type}-{receiver_type}"
        rule, created = SupplyChainRule.objects.update_or_create(
            sender_type=sender_type,
            receiver_type=receiver_type,
            defaults={
                'rule_id': rule_id,
                'is_allowed': is_allowed,
                'notes': notes
            }
        )
        return Response(SupplyChainRuleSerializer(rule).data)


class ParticipantViewSet(viewsets.ModelViewSet):
    queryset = Participant.objects.all()
    serializer_class = ParticipantSerializer

    @action(detail=False, methods=['post'])
    def login(self, request):
        email = request.data.get('email', '').strip().lower()
        try:
            participant = Participant.objects.get(email__iexact=email)
            if participant.account_status == 'suspended':
                return Response(
                    {'error': 'This account has been suspended by the administrator.'},
                    status=status.HTTP_403_FORBIDDEN
                )
            if participant.account_status == 'rejected':
                return Response(
                    {'error': f'Registration rejected: {participant.rejection_reason or "Requirements not met."}'},
                    status=status.HTTP_403_FORBIDDEN
                )
            return Response(self.get_serializer(participant).data)
        except Participant.DoesNotExist:
            return Response({'error': 'No registered participant found with this email.'}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=False, methods=['post'])
    def register_participant(self, request):
        data = request.data
        email = data.get('email', '').strip().lower()

        if Participant.objects.filter(email__iexact=email).exists():
            return Response({'error': 'A participant is already registered with this email.'}, status=status.HTTP_400_BAD_REQUEST)

        category = data.get('participant_type', 'farmer')
        prefix_map = {
            'super_admin': 'PART-ADM',
            'manufacturer': 'PART-MAN',
            'distributor': 'PART-DIS',
            'sub_distributor': 'PART-SUB',
            'dealer': 'PART-DEA',
            'farmer': 'PART-FAR',
        }
        prefix = prefix_map.get(category, 'PART-INT')
        count = Participant.objects.filter(participant_type=category).count() + 1
        participant_id = f"{prefix}-{str(count).zfill(3)}"

        is_auto_verified = (category == 'farmer')
        account_status = 'verified' if is_auto_verified else 'pending_verification'

        participant = Participant.objects.create(
            participant_id=participant_id,
            full_name=data.get('full_name', 'Anonymous'),
            email=email,
            phone=data.get('phone', ''),
            cnic=data.get('cnic', ''),
            organization_name=data.get('organization_name', data.get('full_name', 'Independent Farm')),
            organization_type=data.get('organization_type', category),
            participant_type=category,
            business_address=data.get('business_address', ''),
            city=data.get('city', 'Mianwali'),
            district=data.get('district', data.get('city', 'Mianwali')),
            registration_doc_url=data.get('registration_doc_url'),
            account_status=account_status,
            approved_at=timezone.now() if is_auto_verified else None,
            approved_by='SYSTEM_AUTO' if is_auto_verified else ''
        )

        return Response(self.get_serializer(participant).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'])
    def update_status(self, request, pk=None):
        participant = self.get_object()
        new_status = request.data.get('status')
        reason = request.data.get('reason', '')
        admin_id = request.data.get('admin_id', 'PART-ADM-001')

        if new_status not in dict(Participant.STATUS_CHOICES):
            return Response({'error': 'Invalid status.'}, status=status.HTTP_400_BAD_REQUEST)

        participant.account_status = new_status
        if new_status == 'verified':
            participant.approved_at = timezone.now()
            participant.approved_by = admin_id
        elif new_status == 'rejected':
            participant.rejection_reason = reason

        participant.save()
        return Response(self.get_serializer(participant).data)
