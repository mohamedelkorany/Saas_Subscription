from django.db import transaction
from django.utils import timezone
from .models import Payment
from apps.billing.models import Invoice


class PaymentService:

    @staticmethod
    @transaction.atomic
    def record_payment(tenant, invoice: Invoice, amount, payment_date=None,
                       method='bank_transfer', reference='', notes='') -> Payment:
        """
        Record a payment against an invoice.
        Triggers accounting: DR Cash / CR Accounts Receivable
        """
        from apps.accounting.services import AccountingService

        if invoice.tenant != tenant:
            raise PermissionError("Invoice does not belong to this tenant.")

        if invoice.status == 'paid':
            raise ValueError("Invoice is already paid.")

        if invoice.status == 'void':
            raise ValueError("Cannot pay a voided invoice.")

        payment_date = payment_date or timezone.now().date()

        payment = Payment.objects.create(
            tenant=tenant,
            invoice=invoice,
            amount=amount,
            payment_date=payment_date,
            method=method,
            reference=reference,
            notes=notes,
        )

        # ACCOUNTING: DR Cash / CR Accounts Receivable
        AccountingService.record_payment_entry(tenant, payment)

        # Mark invoice as paid
        invoice.status = 'paid'
        invoice.paid_date = payment_date
        invoice.save(update_fields=['status', 'paid_date'])

        return payment
