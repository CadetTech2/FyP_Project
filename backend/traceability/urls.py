from rest_framework.routers import DefaultRouter
from django.urls import path, include
from .views import (
    ProductViewSet, BatchViewSet, TransferViewSet,
    ParticipantInventoryViewSet, TraceabilityEventViewSet, FarmerFieldRecordViewSet
)

router = DefaultRouter()
router.register(r'products', ProductViewSet, basename='product')
router.register(r'batches', BatchViewSet, basename='batch')
router.register(r'transfers', TransferViewSet, basename='transfer')
router.register(r'inventory', ParticipantInventoryViewSet, basename='inventory')
router.register(r'traceability-events', TraceabilityEventViewSet, basename='traceability-event')
router.register(r'farmer-records', FarmerFieldRecordViewSet, basename='farmer-record')

urlpatterns = [
    path('', include(router.urls)),
]
