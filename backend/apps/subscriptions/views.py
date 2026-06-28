from rest_framework import viewsets
from apps.tenants.permissions import IsTenantMember
from .models import SubscriptionPlan, Subscription
from .serializers import SubscriptionPlanSerializer, SubscriptionSerializer


class SubscriptionPlanViewSet(viewsets.ModelViewSet):
    serializer_class = SubscriptionPlanSerializer
    permission_classes = [IsTenantMember]

    def get_queryset(self):
        return SubscriptionPlan.objects.filter(tenant=self.request.tenant)


class SubscriptionViewSet(viewsets.ModelViewSet):
    serializer_class = SubscriptionSerializer
    permission_classes = [IsTenantMember]
    filterset_fields = ['status', 'customer', 'plan']

    def get_queryset(self):
        return Subscription.objects.filter(
            tenant=self.request.tenant
        ).select_related('customer', 'plan')
