from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.decorators import action
from .models import Tenant
from .serializers import TenantSerializer, TenantCreateSerializer
from .permissions import IsSuperAdmin, IsTenantMember


class TenantViewSet(viewsets.ModelViewSet):
    queryset = Tenant.objects.all()

    def get_permissions(self):
        if self.action in ['list', 'create', 'destroy']:
            return [IsSuperAdmin()]
        return [IsTenantMember()]

    def get_serializer_class(self):
        if self.action == 'create':
            return TenantCreateSerializer
        return TenantSerializer

    @action(detail=False, methods=['get'], permission_classes=[IsTenantMember])
    def current(self, request):
        """Return the current user's tenant."""
        serializer = TenantSerializer(request.tenant)
        return Response(serializer.data)
