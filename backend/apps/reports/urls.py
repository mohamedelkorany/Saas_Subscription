from django.urls import path
from .views import IncomeStatementView, BalanceSheetView, DashboardView

urlpatterns = [
    path('income-statement/', IncomeStatementView.as_view(), name='income-statement'),
    path('balance-sheet/', BalanceSheetView.as_view(), name='balance-sheet'),
    path('dashboard/', DashboardView.as_view(), name='dashboard'),
]
