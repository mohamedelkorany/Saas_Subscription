from rest_framework.permissions import BasePermission


class IsTenantMember(BasePermission):
    """Allow access only to authenticated users who belong to a tenant."""
    message = 'You must belong to a tenant to access this resource.'

    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            request.tenant is not None
        )


class IsTenantAdmin(BasePermission):
    """Allow access only to tenant admin users."""
    message = 'You must be a tenant administrator to perform this action.'

    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            request.tenant is not None and
            request.user.is_tenant_admin
        )


class IsSuperAdmin(BasePermission):
    """Allow access only to Django superusers (platform admins)."""
    message = 'You must be a platform administrator.'

    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            request.user.is_superuser
        )
