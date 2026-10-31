from django.db import models
from core.models import Participant


class Product(models.Model):
    product_id = models.CharField(max_length=50, primary_key=True)
    product_name = models.CharField(max_length=200)
    product_code = models.CharField(max_length=50, unique=True)
    category = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    packaging_type = models.CharField(max_length=150)
    package_weight = models.DecimalField(max_digits=10, decimal_places=2, default=50.0)
    package_unit = models.CharField(max_length=20, default='kg')
    manufacturer_name = models.CharField(max_length=200, default='Vanguard Fertilizers Ltd.')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.product_name} ({self.product_code})"


class Batch(models.Model):
    QC_CHOICES = [
        ('PENDING', 'Pending'),
        ('PASSED', 'Passed'),
        ('FAILED', 'Failed'),
    ]

    batch_id = models.CharField(max_length=100, primary_key=True)
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='batches')
    product_name = models.CharField(max_length=200)
    product_code = models.CharField(max_length=50)
    manufacturer = models.ForeignKey(Participant, on_delete=models.CASCADE, related_name='manufactured_batches')
    manufacturing_location = models.CharField(max_length=200)
    production_date = models.DateField()
    expiry_date = models.DateField()
    initial_quantity = models.IntegerField()
    current_quantity = models.IntegerField()
    unit = models.CharField(max_length=30, default='Bags')
    qc_status = models.CharField(max_length=20, choices=QC_CHOICES, default='PENDING')
    qc_report_remarks = models.TextField(blank=True)
    qc_tested_by = models.CharField(max_length=150, blank=True)
    qc_test_date = models.DateTimeField(null=True, blank=True)
    qr_code_payload = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.batch_id} - {self.product_name} [{self.qc_status}]"


class Transfer(models.Model):
    STATUS_CHOICES = [
        ('DISPATCHED', 'Dispatched'),
        ('RECEIVED', 'Received'),
        ('REJECTED', 'Rejected'),
        ('CANCELLED', 'Cancelled'),
    ]

    transfer_id = models.CharField(max_length=50, primary_key=True)
    batch = models.ForeignKey(Batch, on_delete=models.CASCADE, related_name='transfers')
    product_id = models.CharField(max_length=50)
    product_name = models.CharField(max_length=200)
    sender = models.ForeignKey(Participant, on_delete=models.CASCADE, related_name='outgoing_transfers')
    sender_name = models.CharField(max_length=200)
    sender_type = models.CharField(max_length=50)
    receiver = models.ForeignKey(Participant, on_delete=models.CASCADE, related_name='incoming_transfers')
    receiver_name = models.CharField(max_length=200)
    receiver_type = models.CharField(max_length=50)
    dispatched_quantity = models.IntegerField()
    received_quantity = models.IntegerField(null=True, blank=True)
    unit = models.CharField(max_length=30, default='Bags')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='DISPATCHED')
    dispatched_at = models.DateTimeField(auto_now_add=True)
    received_at = models.DateTimeField(null=True, blank=True)
    rejected_at = models.DateTimeField(null=True, blank=True)
    rejection_reason = models.TextField(blank=True)
    shipment_vehicle_no = models.CharField(max_length=100, blank=True)
    driver_name = models.CharField(max_length=100, blank=True)
    driver_phone = models.CharField(max_length=50, blank=True)
    notes = models.TextField(blank=True)

    class Meta:
        ordering = ['-dispatched_at']

    def __str__(self):
        return f"{self.transfer_id}: {self.sender_name} -> {self.receiver_name} ({self.dispatched_quantity} {self.unit})"


class ParticipantInventory(models.Model):
    participant = models.ForeignKey(Participant, on_delete=models.CASCADE, related_name='inventory_items')
    batch = models.ForeignKey(Batch, on_delete=models.CASCADE, related_name='inventories')
    product_id = models.CharField(max_length=50)
    product_name = models.CharField(max_length=200)
    unit = models.CharField(max_length=30, default='Bags')
    available_quantity = models.IntegerField(default=0)
    received_quantity = models.IntegerField(default=0)
    dispatched_quantity = models.IntegerField(default=0)
    last_updated = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('participant', 'batch')

    def __str__(self):
        return f"{self.participant.full_name}: {self.batch.batch_id} ({self.available_quantity} {self.unit})"


class TraceabilityEvent(models.Model):
    event_id = models.CharField(max_length=50, primary_key=True)
    batch = models.ForeignKey(Batch, on_delete=models.CASCADE, related_name='traceability_events')
    transfer = models.ForeignKey(Transfer, on_delete=models.SET_NULL, null=True, blank=True)
    event_type = models.CharField(max_length=50)
    actor_id = models.CharField(max_length=50)
    actor_name = models.CharField(max_length=150)
    actor_role = models.CharField(max_length=50)
    target_id = models.CharField(max_length=50, blank=True)
    target_name = models.CharField(max_length=150, blank=True)
    target_role = models.CharField(max_length=50, blank=True)
    quantity = models.IntegerField(default=0)
    unit = models.CharField(max_length=30, default='Bags')
    location = models.CharField(max_length=200, blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)
    verification_hash = models.CharField(max_length=128)
    metadata = models.JSONField(default=dict, blank=True)

    class Meta:
        ordering = ['timestamp']

    def __str__(self):
        return f"{self.batch.batch_id} - {self.event_type} by {self.actor_name}"


class FarmerFieldRecord(models.Model):
    record_id = models.CharField(max_length=50, primary_key=True)
    farmer = models.ForeignKey(Participant, on_delete=models.CASCADE, related_name='farmer_records')
    farmer_name = models.CharField(max_length=150)
    batch = models.ForeignKey(Batch, on_delete=models.CASCADE)
    product_name = models.CharField(max_length=200)
    dealer_name = models.CharField(max_length=200)
    dealer_id = models.CharField(max_length=50)
    purchase_quantity = models.IntegerField()
    unit = models.CharField(max_length=30, default='Bags')
    purchase_date = models.DateField()
    crop_type = models.CharField(max_length=100, blank=True)
    field_area_acres = models.DecimalField(max_digits=8, decimal_places=2, null=True, blank=True)
    application_method = models.CharField(max_length=200, blank=True)
    notes = models.TextField(blank=True)

    def __str__(self):
        return f"{self.farmer_name} - {self.batch.batch_id} ({self.purchase_quantity} {self.unit})"
