from rest_framework import serializers
from .models import IntermediaryType, SupplyChainRule, Participant


class IntermediaryTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = IntermediaryType
        fields = '__all__'


class SupplyChainRuleSerializer(serializers.ModelSerializer):
    class Meta:
        model = SupplyChainRule
        fields = '__all__'


class ParticipantSerializer(serializers.ModelSerializer):
    class Meta:
        model = Participant
        fields = '__all__'
