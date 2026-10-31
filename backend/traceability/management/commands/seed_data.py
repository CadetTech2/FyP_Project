"""
Management command: seed_data
Seeds the database with demo data matching the frontend initialData.ts
Usage: python manage.py seed_data
       python manage.py seed_data --clear    (clear existing data first)
"""
import json
from datetime import date, timedelta
from django.core.management.base import BaseCommand
from django.utils import timezone
from core.models import IntermediaryType, SupplyChainRule, Participant
from traceability.models import Product, Batch, Transfer, ParticipantInventory, TraceabilityEvent, FarmerFieldRecord
import hashlib


def make_hash(batch_id, actor_id, event_type, ts):
    raw = f"{batch_id}|{actor_id}|{event_type}|{ts}"
    return hashlib.sha256(raw.encode()).hexdigest()


class Command(BaseCommand):
    help = 'Seeds the database with demo supply chain data for VAN Fertilizers MVP'

    def add_arguments(self, parser):
        parser.add_argument('--clear', action='store_true', help='Clear existing data before seeding')

    def handle(self, *args, **options):
        if options['clear']:
            self.stdout.write(self.style.WARNING('Clearing existing data...'))
            FarmerFieldRecord.objects.all().delete()
            TraceabilityEvent.objects.all().delete()
            Transfer.objects.all().delete()
            ParticipantInventory.objects.all().delete()
            Batch.objects.all().delete()
            Product.objects.all().delete()
            Participant.objects.all().delete()
            SupplyChainRule.objects.all().delete()
            IntermediaryType.objects.all().delete()
            self.stdout.write(self.style.SUCCESS('Data cleared.'))

        self.stdout.write('Seeding IntermediaryTypes...')
        types_data = [
            {'type_id': 'IT-001', 'type_name': 'Super Admin', 'category_key': 'super_admin', 'description': 'System administrator with full control', 'is_system_default': True, 'order_index': 0, 'icon_name': 'Shield'},
            {'type_id': 'IT-002', 'type_name': 'Manufacturer', 'category_key': 'manufacturer', 'description': 'Fertilizer production entity (VAN)', 'is_system_default': True, 'order_index': 1, 'icon_name': 'Factory'},
            {'type_id': 'IT-003', 'type_name': 'Distributor', 'category_key': 'distributor', 'description': 'Regional bulk distributor', 'is_system_default': True, 'order_index': 2, 'icon_name': 'Truck'},
            {'type_id': 'IT-004', 'type_name': 'Sub-Distributor', 'category_key': 'sub_distributor', 'description': 'Area-level sub-distributor', 'is_system_default': True, 'order_index': 3, 'icon_name': 'Package'},
            {'type_id': 'IT-005', 'type_name': 'Dealer / Seller', 'category_key': 'dealer', 'description': 'Local retail dealer', 'is_system_default': True, 'order_index': 4, 'icon_name': 'Store'},
            {'type_id': 'IT-006', 'type_name': 'Farmer', 'category_key': 'farmer', 'description': 'End consumer / field farmer', 'is_system_default': True, 'order_index': 5, 'icon_name': 'Sprout'},
        ]
        for t in types_data:
            IntermediaryType.objects.get_or_create(type_id=t['type_id'], defaults=t)

        self.stdout.write('Seeding SupplyChainRules...')
        rules_data = [
            ('manufacturer', 'distributor'),
            ('manufacturer', 'dealer'),
            ('distributor', 'sub_distributor'),
            ('distributor', 'dealer'),
            ('sub_distributor', 'dealer'),
            ('dealer', 'farmer'),
        ]
        for sender, receiver in rules_data:
            SupplyChainRule.objects.get_or_create(
                sender_type=sender,
                receiver_type=receiver,
                defaults={'rule_id': f'rule-{sender}-{receiver}', 'is_allowed': True}
            )

        self.stdout.write('Seeding Participants...')
        participants_data = [
            {
                'participant_id': 'PART-ADM-001',
                'full_name': 'System Administrator',
                'email': 'admin@van.com',
                'phone': '+92-51-1234567',
                'cnic': '38401-1234567-1',
                'organization_name': 'VAN Fertilizers (Admin)',
                'organization_type': 'Government',
                'participant_type': 'super_admin',
                'business_address': 'VAN Head Office, Islamabad',
                'city': 'Islamabad',
                'district': 'Islamabad',
                'account_status': 'verified',
            },
            {
                'participant_id': 'PART-MAN-001',
                'full_name': 'Muhammad Ashir Khan',
                'email': 'manufacturer@van.com',
                'phone': '+92-459-123456',
                'cnic': '38401-9876543-2',
                'organization_name': 'Vanguard Fertilizers Ltd.',
                'organization_type': 'Manufacturing',
                'participant_type': 'manufacturer',
                'business_address': 'VAN Industrial Zone, Mianwali',
                'city': 'Mianwali',
                'district': 'Mianwali',
                'account_status': 'verified',
            },
            {
                'participant_id': 'PART-DIS-001',
                'full_name': 'Asim Abid',
                'email': 'distributor@van.com',
                'phone': '+92-300-1234567',
                'cnic': '38401-5555555-3',
                'organization_name': 'Punjab Agri Distributors',
                'organization_type': 'Distribution',
                'participant_type': 'distributor',
                'business_address': 'Main Bazar, Lahore',
                'city': 'Lahore',
                'district': 'Lahore',
                'account_status': 'verified',
            },
            {
                'participant_id': 'PART-SUB-001',
                'full_name': 'Khalid Mehmood',
                'email': 'subdist@van.com',
                'phone': '+92-301-9876543',
                'cnic': '38401-4444444-4',
                'organization_name': 'Sargodha Fertilizer Supplies',
                'organization_type': 'Sub-Distribution',
                'participant_type': 'sub_distributor',
                'business_address': 'Satellite Town, Sargodha',
                'city': 'Sargodha',
                'district': 'Sargodha',
                'account_status': 'verified',
            },
            {
                'participant_id': 'PART-DEA-001',
                'full_name': 'Tariq Ali',
                'email': 'dealer@van.com',
                'phone': '+92-302-5678901',
                'cnic': '38401-3333333-5',
                'organization_name': 'Ali Fertilizer Store',
                'organization_type': 'Retail',
                'participant_type': 'dealer',
                'business_address': 'Chak 47, Bhakkar Road, Mianwali',
                'city': 'Mianwali',
                'district': 'Mianwali',
                'account_status': 'verified',
            },
            {
                'participant_id': 'PART-FAR-001',
                'full_name': 'Ghulam Rasool',
                'email': 'farmer@van.com',
                'phone': '+92-303-1122334',
                'cnic': '38401-2222222-6',
                'organization_name': 'Rasool Family Farm',
                'organization_type': 'Farming',
                'participant_type': 'farmer',
                'business_address': 'Village Chak 12, Mianwali',
                'city': 'Mianwali',
                'district': 'Mianwali',
                'account_status': 'verified',
            },
        ]
        participants = {}
        for pd in participants_data:
            p, _ = Participant.objects.get_or_create(participant_id=pd['participant_id'], defaults={
                **pd,
                'approved_at': timezone.now(),
                'approved_by': 'SYSTEM_SEED',
            })
            participants[pd['participant_id']] = p

        self.stdout.write('Seeding Products...')
        products_data = [
            {'product_id': 'PROD-001', 'product_name': 'Urea', 'product_code': 'UREA-46', 'category': 'Nitrogen Fertilizer', 'description': 'Granular urea - 46% N', 'packaging_type': '50kg Bags', 'package_weight': 50, 'package_unit': 'kg'},
            {'product_id': 'PROD-002', 'product_name': 'DAP', 'product_code': 'DAP-18-46', 'category': 'Phosphate Fertilizer', 'description': 'Di-Ammonium Phosphate - 18-46-0', 'packaging_type': '50kg Bags', 'package_weight': 50, 'package_unit': 'kg'},
            {'product_id': 'PROD-003', 'product_name': 'NPK', 'product_code': 'NPK-15-15-15', 'category': 'Compound Fertilizer', 'description': 'NPK blend 15-15-15', 'packaging_type': '50kg Bags', 'package_weight': 50, 'package_unit': 'kg'},
            {'product_id': 'PROD-004', 'product_name': 'SOP', 'product_code': 'SOP-0-0-50', 'category': 'Potash Fertilizer', 'description': 'Sulphate of Potash - 50% K2O', 'packaging_type': '25kg Bags', 'package_weight': 25, 'package_unit': 'kg'},
        ]
        products = {}
        for pd in products_data:
            p, _ = Product.objects.get_or_create(product_id=pd['product_id'], defaults=pd)
            products[pd['product_id']] = p

        self.stdout.write('Seeding Batches...')
        manufacturer = participants['PART-MAN-001']
        today = date.today()

        batch1, _ = Batch.objects.get_or_create(
            batch_id='VAN-UREA-2026-001',
            defaults={
                'product': products['PROD-001'],
                'product_name': 'Urea',
                'product_code': 'UREA-46',
                'manufacturer': manufacturer,
                'manufacturing_location': 'VAN Plant - Mianwali',
                'production_date': today - timedelta(days=30),
                'expiry_date': today + timedelta(days=730),
                'initial_quantity': 5000,
                'current_quantity': 5000,
                'unit': 'Bags',
                'qc_status': 'PASSED',
                'qc_report_remarks': 'All parameters within specification. Nitrogen content: 46.2%',
                'qc_tested_by': 'VAN QC Lab',
                'qc_test_date': timezone.now() - timedelta(days=28),
                'qr_code_payload': json.dumps({'batch_id': 'VAN-UREA-2026-001', 'product': 'Urea', 'trace_url': '/trace/VAN-UREA-2026-001'}),
            }
        )

        batch2, _ = Batch.objects.get_or_create(
            batch_id='VAN-DAP-2026-002',
            defaults={
                'product': products['PROD-002'],
                'product_name': 'DAP',
                'product_code': 'DAP-18-46',
                'manufacturer': manufacturer,
                'manufacturing_location': 'VAN Plant - Mianwali',
                'production_date': today - timedelta(days=20),
                'expiry_date': today + timedelta(days=730),
                'initial_quantity': 3000,
                'current_quantity': 3000,
                'unit': 'Bags',
                'qc_status': 'PASSED',
                'qc_report_remarks': 'QC PASSED. P2O5: 46.1%',
                'qc_tested_by': 'VAN QC Lab',
                'qc_test_date': timezone.now() - timedelta(days=18),
                'qr_code_payload': json.dumps({'batch_id': 'VAN-DAP-2026-002', 'product': 'DAP', 'trace_url': '/trace/VAN-DAP-2026-002'}),
            }
        )

        batch3, _ = Batch.objects.get_or_create(
            batch_id='VAN-NPK-2026-003',
            defaults={
                'product': products['PROD-003'],
                'product_name': 'NPK',
                'product_code': 'NPK-15-15-15',
                'manufacturer': manufacturer,
                'manufacturing_location': 'VAN Plant - Mianwali',
                'production_date': today - timedelta(days=5),
                'expiry_date': today + timedelta(days=730),
                'initial_quantity': 2000,
                'current_quantity': 2000,
                'unit': 'Bags',
                'qc_status': 'PENDING',
                'qc_report_remarks': 'QC under review',
                'qr_code_payload': json.dumps({'batch_id': 'VAN-NPK-2026-003', 'product': 'NPK', 'trace_url': '/trace/VAN-NPK-2026-003'}),
            }
        )

        self.stdout.write('Seeding manufacturer inventory...')
        inv_defaults = [
            (manufacturer, batch1, 'PROD-001', 'Urea', 5000),
            (manufacturer, batch2, 'PROD-002', 'DAP', 3000),
            (manufacturer, batch3, 'PROD-003', 'NPK', 2000),
        ]
        for part, batch, pid, pname, qty in inv_defaults:
            ParticipantInventory.objects.get_or_create(
                participant=part, batch=batch,
                defaults={'product_id': pid, 'product_name': pname, 'unit': 'Bags',
                          'available_quantity': qty, 'received_quantity': qty, 'dispatched_quantity': 0}
            )

        self.stdout.write('Seeding Traceability Events (genesis events)...')
        for batch in [batch1, batch2, batch3]:
            if not TraceabilityEvent.objects.filter(batch=batch, event_type='BATCH_CREATED').exists():
                TraceabilityEvent.objects.create(
                    event_id=f'EVT-GENESIS-{batch.batch_id}',
                    batch=batch,
                    transfer=None,
                    event_type='BATCH_CREATED',
                    actor_id=manufacturer.participant_id,
                    actor_name=manufacturer.full_name,
                    actor_role='manufacturer',
                    quantity=batch.initial_quantity,
                    unit=batch.unit,
                    location=batch.manufacturing_location,
                    verification_hash=make_hash(batch.batch_id, manufacturer.participant_id, 'BATCH_CREATED', batch.created_at.isoformat()),
                    metadata={'product_code': batch.product_code}
                )

        for batch in [batch1, batch2]:
            if not TraceabilityEvent.objects.filter(batch=batch, event_type='QC_PASSED').exists():
                TraceabilityEvent.objects.create(
                    event_id=f'EVT-QC-{batch.batch_id}',
                    batch=batch,
                    transfer=None,
                    event_type='QC_PASSED',
                    actor_id=manufacturer.participant_id,
                    actor_name=manufacturer.full_name,
                    actor_role='manufacturer',
                    quantity=batch.initial_quantity,
                    unit=batch.unit,
                    location=batch.manufacturing_location,
                    verification_hash=make_hash(batch.batch_id, manufacturer.participant_id, 'QC_PASSED', timezone.now().isoformat()),
                    metadata={'remarks': batch.qc_report_remarks}
                )

        self.stdout.write(self.style.SUCCESS('\nSeed data loaded successfully!'))
        self.stdout.write(f'  → {Participant.objects.count()} participants')
        self.stdout.write(f'  → {Product.objects.count()} products')
        self.stdout.write(f'  → {Batch.objects.count()} batches')
        self.stdout.write(f'  → {SupplyChainRule.objects.count()} supply chain rules')
        self.stdout.write(f'  → {IntermediaryType.objects.count()} intermediary types')
        self.stdout.write(f'  → {ParticipantInventory.objects.count()} inventory records')
        self.stdout.write(f'  → {TraceabilityEvent.objects.count()} traceability events')
        self.stdout.write('')
        self.stdout.write(self.style.SUCCESS('Demo Logins (use email in frontend):'))
        self.stdout.write('  admin@van.com         → Super Admin')
        self.stdout.write('  manufacturer@van.com  → Manufacturer')
        self.stdout.write('  distributor@van.com   → Distributor')
        self.stdout.write('  subdist@van.com       → Sub-Distributor')
        self.stdout.write('  dealer@van.com        → Dealer')
        self.stdout.write('  farmer@van.com        → Farmer')
