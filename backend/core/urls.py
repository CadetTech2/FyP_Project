from rest_framework.routers import DefaultRouter
from django.urls import path, include
from .views import IntermediaryTypeViewSet, SupplyChainRuleViewSet, ParticipantViewSet

router = DefaultRouter()
router.register(r'intermediary-types', IntermediaryTypeViewSet, basename='intermediary-type')
router.register(r'supply-chain-rules', SupplyChainRuleViewSet, basename='supply-chain-rule')
router.register(r'participants', ParticipantViewSet, basename='participant')

urlpatterns = [
    path('', include(router.urls)),
]
