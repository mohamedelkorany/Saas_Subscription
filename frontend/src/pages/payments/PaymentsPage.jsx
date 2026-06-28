import { useState, useCallback } from 'react'
import { Box, Button, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Alert, MenuItem } from '@mui/material'
import { Add } from '@mui/icons-material'
import { paymentsAPI, invoicesAPI } from '../../api/endpoints'
import { useApi } from '../../hooks/useApi'
import DataTable from '../../components/DataTable'
import PageHeader from '../../components/PageHeader'

const EMPTY = { invoice: '', amount: '', payment_date: new Date().toISOString().split('T')[0], method: 'bank_transfer', reference: '' }

export default function PaymentsPage() {
  const { data, loading, execute: reload } = useApi(useCallback(() => paymentsAPI.list(), []))
  const { data: invoicesData } = useApi(useCallback(() => invoicesAPI.list({ status: 'sent' }), []))
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const unpaidInvoices = (invoicesData?.results || invoicesData || []).filter(i => i.status === 'sent')

  const handleInvoiceChange = (invoiceId) => {
    const inv = unpaidInvoices.find(i => i.id === parseInt(invoiceId))
    setForm({ ...form, invoice: invoiceId, amount: inv?.amount || '' })
  }

  const handleSubmit = async () => {
    setSaving(true); setError('')
    try {
      await paymentsAPI.create(form)
      setOpen(false); setForm(EMPTY); reload()
    } catch (err) {
      setError(JSON.stringify(err.response?.data || 'Failed'))
    } finally { setSaving(false) }
  }

  const columns = [
    { key: 'id', label: 'Payment #', render: (v) => `PAY-${String(v).padStart(5, '0')}` },
    { key: 'customer_name', label: 'Customer' },
    { key: 'invoice_number', label: 'Invoice' },
    { key: 'amount', label: 'Amount', render: (v) => `$${parseFloat(v).toFixed(2)}` },
    { key: 'method', label: 'Method', render: (v) => v.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase()) },
    { key: 'reference', label: 'Reference' },
    { key: 'payment_date', label: 'Date', render: (v) => new Date(v).toLocaleDateString() },
  ]

  return (
    <Box>
      <PageHeader title="Payments" subtitle="Record payments against invoices"
        action={() => { setForm(EMPTY); setError(''); setOpen(true) }} actionLabel="Record Payment" actionIcon={<Add />} />
      <DataTable columns={columns} rows={data?.results || data || []} loading={loading} />

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle fontWeight={700}>Record Payment</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <TextField select fullWidth label="Invoice (unpaid only)" margin="dense" value={form.invoice}
            onChange={(e) => handleInvoiceChange(e.target.value)}>
            {unpaidInvoices.map((inv) => (
              <MenuItem key={inv.id} value={inv.id}>
                {inv.invoice_number} — {inv.customer_name} — ${parseFloat(inv.amount).toFixed(2)}
              </MenuItem>
            ))}
          </TextField>
          <TextField fullWidth label="Amount ($)" margin="dense" type="number" value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })} />
          <TextField fullWidth label="Payment Date" margin="dense" type="date" value={form.payment_date}
            onChange={(e) => setForm({ ...form, payment_date: e.target.value })}
            InputLabelProps={{ shrink: true }} />
          <TextField select fullWidth label="Method" margin="dense" value={form.method}
            onChange={(e) => setForm({ ...form, method: e.target.value })}>
            {['bank_transfer', 'credit_card', 'cash', 'other'].map((m) => (
              <MenuItem key={m} value={m}>{m.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase())}</MenuItem>
            ))}
          </TextField>
          <TextField fullWidth label="Reference (optional)" margin="dense" value={form.reference}
            onChange={(e) => setForm({ ...form, reference: e.target.value })} />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit} disabled={saving} disableElevation>
            {saving ? 'Saving...' : 'Record Payment'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
