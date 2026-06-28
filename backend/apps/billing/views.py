from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from apps.tenants.permissions import IsTenantMember
from .models import Invoice
from .serializers import InvoiceSerializer
from .services import BillingService


class InvoiceViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = InvoiceSerializer
    permission_classes = [IsTenantMember]
    filterset_fields = ['status', 'subscription']

    def get_queryset(self):
        return Invoice.objects.filter(
            tenant=self.request.tenant
        ).select_related('subscription__customer', 'subscription__plan')

    @action(detail=False, methods=['post'], url_path='run-monthly')
    def run_monthly(self, request):
        """
        POST /api/billing/invoices/run-monthly/
        Simulates the monthly billing cron job.
        Creates invoices for all active subscriptions.
        """
        invoices = BillingService.run_monthly_billing(request.tenant)
        serializer = InvoiceSerializer(invoices, many=True)
        return Response({
            'message': f'{len(invoices)} invoice(s) generated.',
            'invoices': serializer.data,
        }, status=status.HTTP_201_CREATED)
