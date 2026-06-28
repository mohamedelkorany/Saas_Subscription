import React, { useEffect, useState } from 'react'
import { Box, Button, Alert, Chip } from '@mui/material'
import { PlayArrow } from '@mui/icons-material'
import { invoicesAPI } from '../api/services'
import { PageHeader, DataTable, StatusChip, ErrorAlert } from '../components/shared'

export default function InvoicesPage() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [billingResult, setBillingResult] = useState(null)

  const load = () => {
    setLoading(true)
    invoicesAPI.list()
      .then(r => setRows(r.data.results || r.data))
      .catch(setError)
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const runMonthly = async () => {
    try {
      const r = await invoicesAPI.runMonthly()
      setBillingResult({ type: 'success', msg: r.data.message })
      load()
    } catch (e) {
      setBillingResult({ type: 'error', msg: e?.response?.data?.detail || e.message })
    }
  }

  const columns = [
    { key: 'invoice_number', label: 'Invoice #' },
    { key: 'customer_name', label: 'Customer' },
    { key: 'plan_name', label: 'Plan' },
    { key: 'amount', label: 'Amount', render: r => `$${Number(r.amount).toFixed(2)}`, align: 'right' },
    { key: 'issue_date', label: 'Issue Date' },
    { key: 'due_date', label: 'Due Date' },
    { key: 'status', label: 'Status', render: r => <StatusChip status={r.status} /> },
    {
      key: 'revenue_recognized', label: 'Rev. Recognized',
      render: r => r.revenue_recognized
        ? <Chip label="Yes" size="small" color="success" variant="outlined" />
        : <Chip label="No" size="small" variant="outlined" />,
    },
  ]

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Box component="h5" sx={{ m: 0, fontWeight: 700, fontSize: '1.25rem' }}>Invoices</Box>
          <Box component="p" sx={{ m: 0, color: 'text.secondary', fontSize: '0.875rem' }}>
            All generated invoices for your tenant
          </Box>
        </Box>
        <Button variant="contained" startIcon={<PlayArrow />} onClick={runMonthly}>
          Run Monthly Billing
        </Button>
      </Box>

      {billingResult && (
        <Alert severity={billingResult.type} onClose={() => setBillingResult(null)} sx={{ mb: 2 }}>
          {billingResult.msg}
        </Alert>
      )}
      <ErrorAlert error={error} />
      <DataTable columns={columns} rows={rows} loading={loading} emptyMsg="No invoices yet. Run monthly billing to generate invoices." />
    </Box>
  )
}
