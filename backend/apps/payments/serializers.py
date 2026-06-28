from rest_framework import serializers
from .models import Payment


class PaymentSerializer(serializers.ModelSerializer):
    invoice_number = serializers.CharField(source='invoice.invoice_number', read_only=True)
    customer_name = serializers.CharField(
        source='invoice.subscription.customer.name', read_only=True
    )

    class Meta:
        model = Payment
        fields = [
            'id', 'invoice', 'invoice_number', 'customer_name',
            'amount', 'payment_date', 'method', 'reference', 'notes', 'created_at',
        ]
        read_only_fields = ['id', 'created_at']


class PaymentCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = ['invoice', 'amount', 'payment_date', 'method', 'reference', 'notes']

    def validate_invoice(self, value):
        if value.tenant != self.context['request'].tenant:
            raise serializers.ValidationError("Invoice does not belong to your tenant.")
        if value.status == 'paid':
            raise serializers.ValidationError("Invoice is already paid.")
        if value.status == 'void':
            raise serializers.ValidationError("Cannot pay a voided invoice.")
        return value

    def validate_amount(self, value):
        if value <= 0:
            raise serializers.ValidationError("Payment amount must be positive.")
        return value

    def create(self, validated_data):
        from .services import PaymentService
        tenant = self.context['request'].tenant
        invoice = validated_data.pop('invoice')
        return PaymentService.record_payment(tenant=tenant, invoice=invoice, **validated_data)
