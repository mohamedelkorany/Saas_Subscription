from rest_framework import viewsets, status
from rest_framework.response import Response
from apps.tenants.permissions import IsTenantMember
from .models import Payment
from .serializers import PaymentSerializer, PaymentCreateSerializer


class PaymentViewSet(viewsets.ModelViewSet):
    permission_classes = [IsTenantMember]
    filterset_fields = ['invoice', 'method']

    def get_queryset(self):
        return Payment.objects.filter(
            tenant=self.request.tenant
        ).select_related('invoice__subscription__customer')

    def get_serializer_class(self):
        if self.action == 'create':
            return PaymentCreateSerializer
        return PaymentSerializer
