from rest_framework import serializers
from .models import SubscriptionPlan, Subscription


class SubscriptionPlanSerializer(serializers.ModelSerializer):
    class Meta:
        model = SubscriptionPlan
        fields = ['id', 'name', 'description', 'price', 'billing_cycle', 'is_active', 'created_at']
        read_only_fields = ['id', 'created_at']

    def create(self, validated_data):
        validated_data['tenant'] = self.context['request'].tenant
        return super().create(validated_data)


class SubscriptionSerializer(serializers.ModelSerializer):
    customer_name = serializers.CharField(source='customer.name', read_only=True)
    plan_name = serializers.CharField(source='plan.name', read_only=True)
    plan_price = serializers.DecimalField(source='plan.price', max_digits=10,
                                          decimal_places=2, read_only=True)

    class Meta:
        model = Subscription
        fields = [
            'id', 'customer', 'customer_name', 'plan', 'plan_name', 'plan_price',
            'status', 'start_date', 'end_date', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']

    def validate_customer(self, value):
        if value.tenant != self.context['request'].tenant:
            raise serializers.ValidationError("Customer does not belong to your tenant.")
        return value

    def validate_plan(self, value):
        if value.tenant != self.context['request'].tenant:
            raise serializers.ValidationError("Plan does not belong to your tenant.")
        return value

    def create(self, validated_data):
        validated_data['tenant'] = self.context['request'].tenant
        return super().create(validated_data)
