from rest_framework import serializers
from .models import ChartOfAccount, JournalEntry, JournalEntryLine


class ChartOfAccountSerializer(serializers.ModelSerializer):
    balance = serializers.SerializerMethodField()

    class Meta:
        model = ChartOfAccount
        fields = ['id', 'code', 'name', 'account_type', 'description', 'is_active', 'balance']

    def get_balance(self, obj):
        return float(obj.get_balance())


class JournalEntryLineSerializer(serializers.ModelSerializer):
    account_name = serializers.CharField(source='account.name', read_only=True)
    account_code = serializers.CharField(source='account.code', read_only=True)

    class Meta:
        model = JournalEntryLine
        fields = ['id', 'account', 'account_name', 'account_code',
                  'description', 'debit_amount', 'credit_amount']


class JournalEntrySerializer(serializers.ModelSerializer):
    lines = JournalEntryLineSerializer(many=True, read_only=True)
    is_balanced = serializers.SerializerMethodField()

    class Meta:
        model = JournalEntry
        fields = ['id', 'entry_type', 'description', 'reference_id',
                  'date', 'created_at', 'lines', 'is_balanced']

    def get_is_balanced(self, obj):
        return obj.is_balanced()
