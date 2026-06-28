from django.db import transaction
from .models import Tenant


class TenantService:
    """
    Business logic for tenant management.
    On creation, sets up: Tenant + Admin User + Default Chart of Accounts.
    """

    @staticmethod
    @transaction.atomic
    def create_tenant(tenant_data: dict, admin_email: str, admin_password: str,
                      admin_first_name: str = '', admin_last_name: str = '') -> Tenant:
        from apps.users.models import User
        from apps.accounting.services import AccountingService

        # 1. Create tenant
        tenant = Tenant.objects.create(**tenant_data)

        # 2. Create admin user for this tenant
        user = User.objects.create_user(
            email=admin_email,
            password=admin_password,
            first_name=admin_first_name,
            last_name=admin_last_name,
            tenant=tenant,
            is_tenant_admin=True,
        )

        # 3. Seed default Chart of Accounts
        AccountingService.create_default_chart_of_accounts(tenant)

        return tenant
