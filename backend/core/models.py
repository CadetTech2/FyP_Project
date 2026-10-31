from django.db import models


class IntermediaryType(models.Model):
    type_id = models.CharField(max_length=50, primary_key=True)
    type_name = models.CharField(max_length=100)
    category_key = models.CharField(max_length=50, unique=True)
    description = models.TextField(blank=True)
    is_system_default = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    order_index = models.IntegerField(default=1)
    icon_name = models.CharField(max_length=50, blank=True, default='Building2')

    class Meta:
        ordering = ['order_index']

    def __str__(self):
        return f"{self.type_name} ({self.category_key})"


class SupplyChainRule(models.Model):
    rule_id = models.CharField(max_length=100, primary_key=True)
    sender_type = models.CharField(max_length=50)
    receiver_type = models.CharField(max_length=50)
    is_allowed = models.BooleanField(default=True)
    notes = models.TextField(blank=True)

    class Meta:
        unique_together = ('sender_type', 'receiver_type')

    def __str__(self):
        status = "ALLOWED" if self.is_allowed else "BLOCKED"
        return f"{self.sender_type} -> {self.receiver_type} [{status}]"


class Participant(models.Model):
    STATUS_CHOICES = [
        ('pending_verification', 'Pending Verification'),
        ('verified', 'Verified'),
        ('rejected', 'Rejected'),
        ('suspended', 'Suspended'),
    ]

    participant_id = models.CharField(max_length=50, primary_key=True)
    full_name = models.CharField(max_length=150)
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=30)
    cnic = models.CharField(max_length=30, blank=True)
    organization_name = models.CharField(max_length=200)
    organization_type = models.CharField(max_length=100)
    participant_type = models.CharField(max_length=50)
    business_address = models.TextField()
    city = models.CharField(max_length=100)
    district = models.CharField(max_length=100, blank=True)
    registration_doc_url = models.URLField(blank=True, null=True)
    account_status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='pending_verification')
    created_at = models.DateTimeField(auto_now_add=True)
    approved_at = models.DateTimeField(null=True, blank=True)
    approved_by = models.CharField(max_length=50, blank=True)
    rejection_reason = models.TextField(blank=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.full_name} ({self.participant_id}) - {self.participant_type}"
