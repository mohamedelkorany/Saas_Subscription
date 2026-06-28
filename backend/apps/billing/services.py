"""
Billing Service — Monthly Invoice Generation

Simulates a cron job that:
1. Finds all active subscriptions
2. Creates an Invoice for each
3. Immediately records the accounting journal entry:
   DR Accounts Receivable / CR Deferred Revenue
"""
from datetime import date, timedelta
from django.db import transaction
from django.utils import timezone
from .models import Invoice


class BillingService:

    @staticmethod
    def _generate_invoice_number(tenant) -> str:
        count = Invoice.objects.filter(tenant=tenant).count() + 1
        slug = tenant.slug.upper()[:6]
        return f'INV-{slug}-{count:06d}'

    @staticmethod
    @transaction.atomic
    def run_monthly_billing(tenant) -> list:
        """
        Generate invoices for all active subscriptions in this tenant.
        Each invoice creation triggers a double-entry journal entry.
        """
        from apps.subscriptions.models import Subscription
        from apps.accounting.services import AccountingService

        today = timezone.now().date()
        due_date = today + timedelta(days=30)

        active_subs = Subscription.objects.filter(
            tenant=tenant,
            status='active',
        ).select_related('customer', 'plan')

        created_invoices = []
        for sub in active_subs:
            invoice = Invoice.objects.create(
                tenant=tenant,
                subscription=sub,
                invoice_number=BillingService._generate_invoice_number(tenant),
                amount=sub.plan.price,
                status='sent',
                issue_date=today,
                due_date=due_date,
            )
            # ACCOUNTING: DR Accounts Receivable / CR Deferred Revenue
            AccountingService.record_invoice_entry(tenant, invoice)
            created_invoices.append(invoice)

        return created_invoices
