import { useCallback } from 'react'
import { Box, Button, Alert } from '@mui/material'
import { PlayArrow } from '@mui/icons-material'
import { invoicesAPI } from '../../api/endpoints'
import { useApi } from '../../hooks/useApi'
import DataTable from '../../components/DataTable'
import PageHeader from '../../components/PageHeader'
import { StatusChip } from '../../components/DataTable'

export default function InvoicesPage() {
  const { data, loading, execute: reload } = useApi(useCallback(() => invoicesAPI.list(), []))

  const handleRunBilling = async () => {
    try {
      const res = await invoicesAPI.runMonthly()
      alert(`${res.data.message}`)
      reload()
    } catch (err) {
      alert(err.response?.data?.message || 'Billing run failed')
    }
  }

  const columns = [
    { key: 'invoice_number', label: 'Invoice #' },
    { key: 'customer_name', label: 'Customer' },
    { key: 'plan_name', label: 'Plan' },
    { key: 'amount', label: 'Amount', render: (v) => `$${parseFloat(v).toFixed(2)}` },
    { key: 'status', label: 'Status', render: (v) => <StatusChip status={v} /> },
    { key: 'issue_date', label: 'Issue Date', render: (v) => new Date(v).toLocaleDateString() },
    { key: 'due_date', label: 'Due Date', render: (v) => new Date(v).toLocaleDateString() },
    { key: 'revenue_recognized', label: 'Revenue Recognized', render: (v) => v ? '✅ Yes' : '⏳ Pending' },
  ]

  const rows = data?.results || data || []

  return (
    <Box>
      <PageHeader title="Invoices" subtitle={`${rows.length} invoice(s) total`}
        action={handleRunBilling} actionLabel="Run Monthly Billing" actionIcon={<PlayArrow />} />
      <DataTable columns={columns} rows={rows} loading={loading} />
    </Box>
  )
}
