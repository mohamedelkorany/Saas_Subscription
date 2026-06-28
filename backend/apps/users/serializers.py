from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from .models import User


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    """Extended JWT serializer that includes tenant context in response."""

    def validate(self, attrs):
        data = super().validate(attrs)
        user = self.user
        data['user'] = {
            'id': user.id,
            'email': user.email,
            'full_name': user.full_name,
            'is_tenant_admin': user.is_tenant_admin,
            'is_superuser': user.is_superuser,
        }
        if user.tenant:
            data['tenant'] = {
                'id': str(user.tenant.id),
                'name': user.tenant.name,
                'slug': user.tenant.slug,
            }
        else:
            data['tenant'] = None
        return data


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'email', 'first_name', 'last_name', 'full_name',
                  'is_tenant_admin', 'date_joined']
        read_only_fields = ['id', 'date_joined', 'full_name']


class UserCreateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ['email', 'password', 'first_name', 'last_name', 'is_tenant_admin']

    def create(self, validated_data):
        tenant = self.context['request'].tenant
        return User.objects.create_user(tenant=tenant, **validated_data)
