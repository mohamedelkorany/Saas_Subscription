from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from apps.tenants.permissions import IsTenantMember
from .models import ChartOfAccount, JournalEntry
from .serializers import ChartOfAccountSerializer, JournalEntrySerializer
from .services import AccountingService


class ChartOfAccountViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ChartOfAccountSerializer
    permission_classes = [IsTenantMember]

    def get_queryset(self):
        return ChartOfAccount.objects.filter(tenant=self.request.tenant)


class JournalEntryViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = JournalEntrySerializer
    permission_classes = [IsTenantMember]
    filterset_fields = ['entry_type', 'date']

    def get_queryset(self):
        return JournalEntry.objects.filter(
            tenant=self.request.tenant
        ).prefetch_related('lines__account')

    @action(detail=False, methods=['post'], url_path='recognize-revenue')
    def recognize_revenue(self, request):
        """
        POST /api/accounting/journal-entries/recognize-revenue/
        Month-end revenue recognition: moves Deferred Revenue → Subscription Revenue
        for all invoices that have been paid but not yet recognized.
        """
        from apps.billing.models import Invoice
        tenant = request.tenant
        invoices = Invoice.objects.filter(
            tenant=tenant,
            status='paid',
            revenue_recognized=False,
        )
        count = 0
        for invoice in invoices:
            AccountingService.record_revenue_recognition(tenant, invoice)
            invoice.revenue_recognized = True
            invoice.save(update_fields=['revenue_recognized'])
            count += 1

        return Response({
            'message': f'Revenue recognized for {count} invoice(s).',
            'invoices_processed': count,
        })
