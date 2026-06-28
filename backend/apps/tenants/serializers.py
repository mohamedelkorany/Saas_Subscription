from rest_framework import serializers
from .models import Tenant


class TenantSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tenant
        fields = ['id', 'name', 'slug', 'email', 'is_active', 'created_at']
        read_only_fields = ['id', 'created_at']


class TenantCreateSerializer(serializers.ModelSerializer):
    admin_email = serializers.EmailField(write_only=True)
    admin_password = serializers.CharField(write_only=True, min_length=8)
    admin_first_name = serializers.CharField(write_only=True, default='')
    admin_last_name = serializers.CharField(write_only=True, default='')

    class Meta:
        model = Tenant
        fields = ['id', 'name', 'slug', 'email', 'admin_email',
                  'admin_password', 'admin_first_name', 'admin_last_name']
        read_only_fields = ['id']

    def validate_slug(self, value):
        if Tenant.objects.filter(slug=value).exists():
            raise serializers.ValidationError("A tenant with this slug already exists.")
        return value

    def create(self, validated_data):
        from apps.tenants.services import TenantService
        admin_email = validated_data.pop('admin_email')
        admin_password = validated_data.pop('admin_password')
        admin_first_name = validated_data.pop('admin_first_name', '')
        admin_last_name = validated_data.pop('admin_last_name', '')
        tenant = TenantService.create_tenant(
            tenant_data=validated_data,
            admin_email=admin_email,
            admin_password=admin_password,
            admin_first_name=admin_first_name,
            admin_last_name=admin_last_name,
        )
        return tenant
