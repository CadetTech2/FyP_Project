from rest_framework import serializers
from .models import Product, Batch, Transfer, ParticipantInventory, TraceabilityEvent, FarmerFieldRecord


class ProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = '__all__'


class BatchSerializer(serializers.ModelSerializer):
    product_details = ProductSerializer(source='product', read_only=True)

    class Meta:
        model = Batch
        fields = [
            'batch_id', 'product', 'product_details', 'product_name', 'product_code',
            'manufacturer_id', 'manufacturing_location', 'production_date', 'expiry_date',
            'initial_quantity', 'current_quantity', 'unit', 'qc_status',
            'qc_report_remarks', 'qc_tested_by', 'qc_test_date', 'qr_code_payload', 'created_at'
        ]

    def to_representation(self, instance):
        data = super().to_representation(instance)
        # Flatten manufacturer info
        data['manufacturer_name'] = instance.manufacturer.full_name if instance.manufacturer else ''
        data['manufacturer_org'] = instance.manufacturer.organization_name if instance.manufacturer else ''
        return data


class TransferSerializer(serializers.ModelSerializer):
    class Meta:
        model = Transfer
        fields = '__all__'

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data['batch_id'] = instance.batch.batch_id
        data['product_name'] = instance.batch.product_name
        return data


class ParticipantInventorySerializer(serializers.ModelSerializer):
    batch_details = serializers.SerializerMethodField()

    class Meta:
        model = ParticipantInventory
        fields = [
            'id', 'participant_id', 'batch_id', 'batch_details', 'product_id',
            'product_name', 'unit', 'available_quantity', 'received_quantity',
            'dispatched_quantity', 'last_updated'
        ]

    def get_batch_details(self, obj):
        return {
            'batch_id': obj.batch.batch_id,
            'production_date': obj.batch.production_date,
            'expiry_date': obj.batch.expiry_date,
            'qc_status': obj.batch.qc_status,
        }


class TraceabilityEventSerializer(serializers.ModelSerializer):
    class Meta:
        model = TraceabilityEvent
        fields = '__all__'


class FarmerFieldRecordSerializer(serializers.ModelSerializer):
    batch_details = serializers.SerializerMethodField()

    class Meta:
        model = FarmerFieldRecord
        fields = '__all__'

    def get_batch_details(self, obj):
        return {
            'batch_id': obj.batch.batch_id,
            'product_name': obj.batch.product_name,
            'production_date': obj.batch.production_date,
            'expiry_date': obj.batch.expiry_date,
            'qc_status': obj.batch.qc_status,
            'manufacturing_location': obj.batch.manufacturing_location,
        }
