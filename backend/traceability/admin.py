from django.contrib import admin
from .models import Product, Batch, Transfer, ParticipantInventory, TraceabilityEvent, FarmerFieldRecord


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ['product_id', 'product_name', 'product_code', 'category', 'packaging_type', 'package_weight', 'package_unit']
    search_fields = ['product_name', 'product_code', 'category']


@admin.register(Batch)
class BatchAdmin(admin.ModelAdmin):
    list_display = ['batch_id', 'product_name', 'manufacturer', 'initial_quantity', 'current_quantity', 'unit', 'qc_status', 'production_date', 'expiry_date']
    list_filter = ['qc_status', 'unit']
    search_fields = ['batch_id', 'product_name', 'product_code']
    ordering = ['-created_at']
    readonly_fields = ['created_at']


@admin.register(Transfer)
class TransferAdmin(admin.ModelAdmin):
    list_display = ['transfer_id', 'batch_id', 'sender_name', 'receiver_name', 'dispatched_quantity', 'unit', 'status', 'dispatched_at']
    list_filter = ['status']
    search_fields = ['transfer_id', 'sender_name', 'receiver_name', 'batch__batch_id']
    ordering = ['-dispatched_at']
    readonly_fields = ['dispatched_at', 'received_at', 'rejected_at']


@admin.register(ParticipantInventory)
class ParticipantInventoryAdmin(admin.ModelAdmin):
    list_display = ['participant', 'batch', 'product_name', 'available_quantity', 'received_quantity', 'dispatched_quantity', 'unit', 'last_updated']
    search_fields = ['participant__full_name', 'batch__batch_id', 'product_name']
    list_filter = ['unit']


@admin.register(TraceabilityEvent)
class TraceabilityEventAdmin(admin.ModelAdmin):
    list_display = ['event_id', 'batch', 'event_type', 'actor_name', 'actor_role', 'target_name', 'quantity', 'unit', 'timestamp']
    list_filter = ['event_type', 'actor_role']
    search_fields = ['event_id', 'batch__batch_id', 'actor_name', 'actor_id']
    ordering = ['timestamp']
    readonly_fields = ['event_id', 'timestamp', 'verification_hash']


@admin.register(FarmerFieldRecord)
class FarmerFieldRecordAdmin(admin.ModelAdmin):
    list_display = ['record_id', 'farmer_name', 'batch', 'product_name', 'dealer_name', 'purchase_quantity', 'purchase_date']
    search_fields = ['farmer_name', 'batch__batch_id', 'dealer_name']
    ordering = ['-purchase_date']
