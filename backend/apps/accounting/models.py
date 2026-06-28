from django.db import models


class ChartOfAccount(models.Model):
    """Represents an account in the Chart of Accounts."""
    ACCOUNT_TYPE_CHOICES = [
        ('asset', 'Asset'),
        ('liability', 'Liability'),
        ('equity', 'Equity'),
        ('revenue', 'Revenue'),
        ('expense', 'Expense'),
    ]
    # Codes for well-known accounts used by the system
    CASH = 'CASH'
    ACCOUNTS_RECEIVABLE = 'AR'
    DEFERRED_REVENUE = 'DEFERRED_REV'
    SUBSCRIPTION_REVENUE = 'SUB_REV'

    tenant = models.ForeignKey(
        'tenants.Tenant', on_delete=models.CASCADE, related_name='accounts'
    )
    code = models.CharField(max_length=50)
    name = models.CharField(max_length=255)
    account_type = models.CharField(max_length=20, choices=ACCOUNT_TYPE_CHOICES)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'chart_of_accounts'
        unique_together = [['tenant', 'code']]
        ordering = ['code']

    def __str__(self):
        return f'{self.code} - {self.name}'

    def get_balance(self):
        """Compute account balance from all journal entry lines."""
        from django.db.models import Sum
        lines = self.journal_lines.aggregate(
            total_debit=Sum('debit_amount'),
            total_credit=Sum('credit_amount'),
        )
        debit = lines['total_debit'] or 0
        credit = lines['total_credit'] or 0
        # For assets/expenses: balance = debits - credits (normal debit balance)
        # For liabilities/equity/revenue: balance = credits - debits (normal credit balance)
        if self.account_type in ('asset', 'expense'):
            return debit - credit
        return credit - debit


class JournalEntry(models.Model):
    """
    A balanced double-entry bookkeeping journal entry.
    Every entry must have equal total debits and credits.
    """
    ENTRY_TYPE_CHOICES = [
        ('invoice', 'Invoice Created'),
        ('payment', 'Payment Received'),
        ('revenue_recognition', 'Revenue Recognition'),
        ('adjustment', 'Adjustment'),
    ]

    tenant = models.ForeignKey(
        'tenants.Tenant', on_delete=models.CASCADE, related_name='journal_entries'
    )
    entry_type = models.CharField(max_length=30, choices=ENTRY_TYPE_CHOICES)
    description = models.CharField(max_length=500)
    reference_id = models.CharField(max_length=100, blank=True)  # invoice ID, payment ID, etc.
    date = models.DateField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'journal_entries'
        ordering = ['-date', '-created_at']

    def __str__(self):
        return f'JE-{self.id}: {self.description} ({self.date})'

    def is_balanced(self):
        """Validate debits == credits (the golden rule of double-entry)."""
        from django.db.models import Sum
        totals = self.lines.aggregate(
            total_debit=Sum('debit_amount'),
            total_credit=Sum('credit_amount'),
        )
        return (totals['total_debit'] or 0) == (totals['total_credit'] or 0)


class JournalEntryLine(models.Model):
    """
    A single line in a journal entry.
    Each line debits OR credits one account.
    """
    journal_entry = models.ForeignKey(
        JournalEntry, on_delete=models.CASCADE, related_name='lines'
    )
    account = models.ForeignKey(
        ChartOfAccount, on_delete=models.PROTECT, related_name='journal_lines'
    )
    description = models.CharField(max_length=500, blank=True)
    debit_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    credit_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)

    class Meta:
        db_table = 'journal_entry_lines'

    def __str__(self):
        if self.debit_amount:
            return f'DR {self.account.name}: {self.debit_amount}'
        return f'CR {self.account.name}: {self.credit_amount}'
