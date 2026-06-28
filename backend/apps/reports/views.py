"""
Financial Reports Module

Income Statement: Shows earned Subscription Revenue
Balance Sheet:   Shows Cash, Accounts Receivable, Deferred Revenue balances
"""
from rest_framework.views import APIView
from rest_framework.response import Response
from django.db.models import Sum
from apps.tenants.permissions import IsTenantMember
from apps.accounting.models import ChartOfAccount
from apps.billing.models import Invoice
from apps.subscriptions.models import Subscription


class IncomeStatementView(APIView):
    """
    GET /api/reports/income-statement/
    Returns total recognized (earned) subscription revenue.
    """
    permission_classes = [IsTenantMember]

    def get(self, request):
        tenant = request.tenant
        try:
            revenue_account = ChartOfAccount.objects.get(
                tenant=tenant, code=ChartOfAccount.SUBSCRIPTION_REVENUE
            )
            total_revenue = float(revenue_account.get_balance())
        except ChartOfAccount.DoesNotExist:
            total_revenue = 0.0

        # Additional breakdown
        paid_invoices = Invoice.objects.filter(tenant=tenant, status='paid')
        recognized = paid_invoices.filter(revenue_recognized=True)
        unrecognized = paid_invoices.filter(revenue_recognized=False)

        return Response({
            'report': 'Income Statement',
            'tenant': tenant.name,
            'revenues': {
                'subscription_revenue': total_revenue,
            },
            'total_revenue': total_revenue,
            'details': {
                'paid_invoices_count': paid_invoices.count(),
                'revenue_recognized_count': recognized.count(),
                'pending_recognition_count': unrecognized.count(),
                'pending_recognition_amount': float(
                    unrecognized.aggregate(t=Sum('amount'))['t'] or 0
                ),
            }
        })


class BalanceSheetView(APIView):
    """
    GET /api/reports/balance-sheet/
    Returns current balances for all balance sheet accounts.
    """
    permission_classes = [IsTenantMember]

    def get(self, request):
        tenant = request.tenant
        codes = [
            ChartOfAccount.CASH,
            ChartOfAccount.ACCOUNTS_RECEIVABLE,
            ChartOfAccount.DEFERRED_REVENUE,
        ]

        accounts = ChartOfAccount.objects.filter(tenant=tenant, code__in=codes)
        balances = {acc.code: float(acc.get_balance()) for acc in accounts}

        cash = balances.get(ChartOfAccount.CASH, 0.0)
        ar = balances.get(ChartOfAccount.ACCOUNTS_RECEIVABLE, 0.0)
        deferred = balances.get(ChartOfAccount.DEFERRED_REVENUE, 0.0)

        total_assets = cash + ar
        total_liabilities = deferred
        equity = total_assets - total_liabilities

        # Subscription metrics
        active_subs = Subscription.objects.filter(tenant=tenant, status='active').count()
        unpaid_invoices = Invoice.objects.filter(tenant=tenant, status='sent').count()
        unpaid_amount = float(
            Invoice.objects.filter(tenant=tenant, status='sent')
            .aggregate(t=Sum('amount'))['t'] or 0
        )

        return Response({
            'report': 'Balance Sheet',
            'tenant': tenant.name,
            'assets': {
                'cash': cash,
                'accounts_receivable': ar,
                'total_assets': total_assets,
            },
            'liabilities': {
                'deferred_revenue': deferred,
                'total_liabilities': total_liabilities,
            },
            'equity': {
                'retained_earnings': equity,
                'total_equity': equity,
            },
            'total_liabilities_and_equity': total_liabilities + equity,
            'metrics': {
                'active_subscriptions': active_subs,
                'unpaid_invoices_count': unpaid_invoices,
                'unpaid_invoices_amount': unpaid_amount,
            }
        })


class DashboardView(APIView):
    """
    GET /api/reports/dashboard/
    Summary cards for the React dashboard.
    """
    permission_classes = [IsTenantMember]

    def get(self, request):
        tenant = request.tenant
        from apps.customers.models import Customer

        active_subs = Subscription.objects.filter(tenant=tenant, status='active').count()
        total_customers = Customer.objects.filter(tenant=tenant, is_active=True).count()
        unpaid_invoices = Invoice.objects.filter(tenant=tenant, status='sent')
        unpaid_count = unpaid_invoices.count()
        unpaid_amount = float(unpaid_invoices.aggregate(t=Sum('amount'))['t'] or 0)

        try:
            rev_account = ChartOfAccount.objects.get(
                tenant=tenant, code=ChartOfAccount.SUBSCRIPTION_REVENUE
            )
            total_revenue = float(rev_account.get_balance())
        except ChartOfAccount.DoesNotExist:
            total_revenue = 0.0

        try:
            cash_account = ChartOfAccount.objects.get(
                tenant=tenant, code=ChartOfAccount.CASH
            )
            total_cash = float(cash_account.get_balance())
        except ChartOfAccount.DoesNotExist:
            total_cash = 0.0

        return Response({
            'active_subscriptions': active_subs,
            'total_customers': total_customers,
            'unpaid_invoices_count': unpaid_count,
            'unpaid_invoices_amount': unpaid_amount,
            'total_revenue': total_revenue,
            'total_cash': total_cash,
        })
