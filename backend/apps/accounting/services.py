"""
Accounting Service — Double-Entry Bookkeeping Engine

Rules enforced:
  1. Every transaction creates a JournalEntry + 2+ JournalEntryLines
  2. Total debits MUST equal total credits (balanced entry)
  3. All accounts belong to the same tenant

Flow:
  Invoice Created  → DR Accounts Receivable / CR Deferred Revenue
  Payment Received → DR Cash / CR Accounts Receivable
  Revenue Recog.   → DR Deferred Revenue / CR Subscription Revenue
"""
from decimal import Decimal
from django.db import transaction
from django.utils import timezone
from .models import ChartOfAccount, JournalEntry, JournalEntryLine


DEFAULT_ACCOUNTS = [
    {
        'code': ChartOfAccount.CASH,
        'name': 'Cash',
        'account_type': 'asset',
        'description': 'Cash and cash equivalents',
    },
    {
        'code': ChartOfAccount.ACCOUNTS_RECEIVABLE,
        'name': 'Accounts Receivable',
        'account_type': 'asset',
        'description': 'Amounts owed by customers for invoiced services',
    },
    {
        'code': ChartOfAccount.DEFERRED_REVENUE,
        'name': 'Deferred Revenue',
        'account_type': 'liability',
        'description': 'Revenue received but not yet earned',
    },
    {
        'code': ChartOfAccount.SUBSCRIPTION_REVENUE,
        'name': 'Subscription Revenue',
        'account_type': 'revenue',
        'description': 'Earned subscription revenue',
    },
]


class AccountingService:

    @staticmethod
    def create_default_chart_of_accounts(tenant):
        """Seed the four standard accounts when a new tenant is created."""
        for account_data in DEFAULT_ACCOUNTS:
            ChartOfAccount.objects.get_or_create(
                tenant=tenant,
                code=account_data['code'],
                defaults=account_data,
            )

    @staticmethod
    def _get_account(tenant, code: str) -> ChartOfAccount:
        try:
            return ChartOfAccount.objects.get(tenant=tenant, code=code, is_active=True)
        except ChartOfAccount.DoesNotExist:
            raise ValueError(
                f"Account '{code}' not found for tenant '{tenant.name}'. "
                "Run tenant setup to create default chart of accounts."
            )

    @staticmethod
    @transaction.atomic
    def record_invoice_entry(tenant, invoice) -> JournalEntry:
        """
        When an invoice is created:
          DR Accounts Receivable (asset ↑)
          CR Deferred Revenue    (liability ↑)

        We credit Deferred Revenue (not revenue yet) because the service
        hasn't been delivered yet — it will be recognized at month-end.
        """
        amount = Decimal(str(invoice.amount))
        ar = AccountingService._get_account(tenant, ChartOfAccount.ACCOUNTS_RECEIVABLE)
        deferred = AccountingService._get_account(tenant, ChartOfAccount.DEFERRED_REVENUE)

        entry = JournalEntry.objects.create(
            tenant=tenant,
            entry_type='invoice',
            description=f'Invoice #{invoice.id} for {invoice.subscription.customer.name}',
            reference_id=str(invoice.id),
            date=invoice.issue_date,
        )
        JournalEntryLine.objects.create(
            journal_entry=entry, account=ar, debit_amount=amount, credit_amount=0,
            description=f'Invoice #{invoice.id} — amount due',
        )
        JournalEntryLine.objects.create(
            journal_entry=entry, account=deferred, debit_amount=0, credit_amount=amount,
            description=f'Invoice #{invoice.id} — deferred until earned',
        )
        assert entry.is_balanced(), f"Journal entry {entry.id} is not balanced!"
        return entry

    @staticmethod
    @transaction.atomic
    def record_payment_entry(tenant, payment) -> JournalEntry:
        """
        When a payment is received:
          DR Cash                 (asset ↑)
          CR Accounts Receivable  (asset ↓)

        Cash increases; the receivable (what customer owes) decreases.
        """
        amount = Decimal(str(payment.amount))
        cash = AccountingService._get_account(tenant, ChartOfAccount.CASH)
        ar = AccountingService._get_account(tenant, ChartOfAccount.ACCOUNTS_RECEIVABLE)

        entry = JournalEntry.objects.create(
            tenant=tenant,
            entry_type='payment',
            description=(
                f'Payment #{payment.id} from '
                f'{payment.invoice.subscription.customer.name}'
            ),
            reference_id=str(payment.id),
            date=payment.payment_date,
        )
        JournalEntryLine.objects.create(
            journal_entry=entry, account=cash, debit_amount=amount, credit_amount=0,
            description=f'Payment #{payment.id} — cash received',
        )
        JournalEntryLine.objects.create(
            journal_entry=entry, account=ar, debit_amount=0, credit_amount=amount,
            description=f'Payment #{payment.id} — receivable cleared',
        )
        assert entry.is_balanced(), f"Journal entry {entry.id} is not balanced!"
        return entry

    @staticmethod
    @transaction.atomic
    def record_revenue_recognition(tenant, invoice) -> JournalEntry:
        """
        Month-end revenue recognition:
          DR Deferred Revenue     (liability ↓)
          CR Subscription Revenue (revenue ↑)

        The service has now been delivered. We move revenue from
        Deferred Revenue to Subscription Revenue (earned).
        """
        amount = Decimal(str(invoice.amount))
        deferred = AccountingService._get_account(tenant, ChartOfAccount.DEFERRED_REVENUE)
        revenue = AccountingService._get_account(tenant, ChartOfAccount.SUBSCRIPTION_REVENUE)

        entry = JournalEntry.objects.create(
            tenant=tenant,
            entry_type='revenue_recognition',
            description=(
                f'Revenue recognition — Invoice #{invoice.id} '
                f'for {invoice.subscription.customer.name}'
            ),
            reference_id=str(invoice.id),
            date=timezone.now().date(),
        )
        JournalEntryLine.objects.create(
            journal_entry=entry, account=deferred, debit_amount=amount, credit_amount=0,
            description=f'Invoice #{invoice.id} — clear deferred revenue',
        )
        JournalEntryLine.objects.create(
            journal_entry=entry, account=revenue, debit_amount=0, credit_amount=amount,
            description=f'Invoice #{invoice.id} — earned revenue recognized',
        )
        assert entry.is_balanced(), f"Journal entry {entry.id} is not balanced!"
        return entry
