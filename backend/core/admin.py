from django.contrib import admin
from .models import IntermediaryType, SupplyChainRule, Participant


@admin.register(IntermediaryType)
class IntermediaryTypeAdmin(admin.ModelAdmin):
    list_display = ['type_id', 'type_name', 'category_key', 'order_index', 'is_active', 'is_system_default']
    list_filter = ['is_active', 'is_system_default']
    search_fields = ['type_name', 'category_key']
    ordering = ['order_index']


@admin.register(SupplyChainRule)
class SupplyChainRuleAdmin(admin.ModelAdmin):
    list_display = ['rule_id', 'sender_type', 'receiver_type', 'is_allowed']
    list_filter = ['is_allowed']
    search_fields = ['sender_type', 'receiver_type']


@admin.register(Participant)
class ParticipantAdmin(admin.ModelAdmin):
    list_display = ['participant_id', 'full_name', 'email', 'participant_type', 'account_status', 'city', 'created_at']
    list_filter = ['participant_type', 'account_status', 'city']
    search_fields = ['full_name', 'email', 'participant_id', 'organization_name', 'cnic']
    ordering = ['-created_at']
    readonly_fields = ['created_at', 'approved_at']
