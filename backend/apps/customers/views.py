from rest_framework import viewsets
from rest_framework.filters import SearchFilter
from apps.tenants.permissions import IsTenantMember
from .models import Customer
from .serializers import CustomerSerializer


class CustomerViewSet(viewsets.ModelViewSet):
    serializer_class = CustomerSerializer
    permission_classes = [IsTenantMember]
    filter_backends = [SearchFilter]
    search_fields = ['name', 'email', 'phone']

    def get_queryset(self):
        return Customer.objects.filter(tenant=self.request.tenant)
