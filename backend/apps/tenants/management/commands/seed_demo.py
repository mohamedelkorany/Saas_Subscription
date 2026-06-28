"""
Management command to seed demo data.
Usage: python manage.py seed_demo
"""
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model


User = get_user_model()


class Command(BaseCommand):
    help = 'Seed demo data: superuser + demo tenant + sample data'

    def handle(self, *args, **options):
        from apps.tenants.services import TenantService
        from apps.customers.models import Customer
        from apps.subscriptions.models import SubscriptionPlan, Subscription
        from datetime import date

        self.stdout.write('🌱 Seeding demo data...')

        # 1. Create superuser
        if not User.objects.filter(email='admin@example.com').exists():
            User.objects.create_superuser(email='admin@example.com', password='admin123')
            self.stdout.write(self.style.SUCCESS('✅ Superuser created: admin@example.com / admin123'))
        else:
            self.stdout.write('ℹ️  Superuser already exists')

        # 2. Create demo tenant
        from apps.tenants.models import Tenant
        if not Tenant.objects.filter(slug='acme-corp').exists():
            tenant = TenantService.create_tenant(
                tenant_data={'name': 'Acme Corp', 'slug': 'acme-corp', 'email': 'billing@acme.com'},
                admin_email='acme@example.com',
                admin_password='acme1234',
                admin_first_name='Alice',
                admin_last_name='Smith',
            )
            self.stdout.write(self.style.SUCCESS(f'✅ Tenant created: Acme Corp'))
            self.stdout.write(self.style.SUCCESS('✅ Admin: acme@example.com / acme1234'))

            # 3. Create plans
            basic = SubscriptionPlan.objects.create(
                tenant=tenant, name='Basic', price=29.99, billing_cycle='monthly',
                description='Essential features for small teams'
            )
            pro = SubscriptionPlan.objects.create(
                tenant=tenant, name='Pro', price=99.99, billing_cycle='monthly',
                description='Advanced features for growing businesses'
            )
            enterprise = SubscriptionPlan.objects.create(
                tenant=tenant, name='Enterprise', price=299.99, billing_cycle='monthly',
                description='Full suite for large organizations'
            )
            self.stdout.write(self.style.SUCCESS('✅ Plans created: Basic, Pro, Enterprise'))

            # 4. Create customers
            customers_data = [
                ('Globex Corporation', 'billing@globex.com', '+1-555-0101'),
                ('Initech', 'finance@initech.com', '+1-555-0102'),
                ('Dunder Mifflin', 'accounts@dundermifflin.com', '+1-555-0103'),
                ('Vandelay Industries', 'ar@vandelay.com', '+1-555-0104'),
            ]
            customers = []
            for name, email, phone in customers_data:
                c = Customer.objects.create(tenant=tenant, name=name, email=email, phone=phone)
                customers.append(c)
            self.stdout.write(self.style.SUCCESS(f'✅ {len(customers)} customers created'))

            # 5. Create subscriptions
            plan_map = [(customers[0], pro), (customers[1], basic), (customers[2], enterprise), (customers[3], basic)]
            for customer, plan in plan_map:
                Subscription.objects.create(
                    tenant=tenant, customer=customer, plan=plan,
                    start_date=date(2025, 1, 1), status='active'
                )
            self.stdout.write(self.style.SUCCESS('✅ 4 active subscriptions created'))
        else:
            self.stdout.write('ℹ️  Demo tenant already exists')

        self.stdout.write('')
        self.stdout.write(self.style.SUCCESS('🎉 Demo data ready!'))
        self.stdout.write('')
        self.stdout.write('Login credentials:')
        self.stdout.write('  Superuser: admin@example.com / admin123')
        self.stdout.write('  Tenant Admin: acme@example.com / acme1234')
        self.stdout.write('')
        self.stdout.write('Next steps:')
        self.stdout.write('  POST /api/billing/invoices/run-monthly/   → Generate invoices')
        self.stdout.write('  POST /api/payments/                       → Record payments')
        self.stdout.write('  POST /api/accounting/journal-entries/recognize-revenue/ → Recognize revenue')
