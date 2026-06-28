from rest_framework import serializers
from .models import Invoice


class InvoiceSerializer(serializers.ModelSerializer):
    customer_name = serializers.CharField(
        source='subscription.customer.name', read_only=True
    )
    plan_name = serializers.CharField(
        source='subscription.plan.name', read_only=True
    )

    class Meta:
        model = Invoice
        fields = [
            'id', 'invoice_number', 'subscription', 'customer_name', 'plan_name',
            'amount', 'status', 'issue_date', 'due_date', 'paid_date',
            'revenue_recognized', 'notes', 'created_at',
        ]
        read_only_fields = ['id', 'invoice_number', 'created_at', 'revenue_recognized']
