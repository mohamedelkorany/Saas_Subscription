import React, { useEffect, useState } from 'react'
import {
  Box, Button, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, Alert, InputAdornment,
} from '@mui/material'
import { Add } from '@mui/icons-material'
import { paymentsAPI, invoicesAPI } from '../api/services'
import { PageHeader, DataTable, ErrorAlert } from '../components/shared'

function PaymentDialog({ open, onClose, onSave }) {
  const [form, setForm] = useState({
    invoice: '', amount: '', payment_date: new Date().toISOString().slice(0, 10),
    method: 'bank_transfer', reference: '', notes: '',
  })
  const [invoices, setInvoices] = useState([])
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    invoicesAPI.list({ status: 'sent' }).then(r => setInvoices(r.data.results || r.data))
    setForm({
      invoice: '', amount: '', payment_date: new Date().toISOString().slice(0, 10),
      method: 'bank_transfer', reference: '', notes: '',
    })
    setError(null)
  }, [open])

  const handleInvoiceChange = (e) => {
    const id = e.target.value
    const inv = invoices.find(i => i.id === id)
    setForm(f => ({ ...f, invoice: id, amount: inv ? inv.amount : '' }))
  }

  const handleSave = async () => {
    setSaving(true)
    setError(null)
    try {
      await paymentsAPI.create(form)
      onSave()
    } catch (e) {
      setError(e?.response?.data || { detail: e.message })
    } finally {
      setSaving(false)
    }
  }

  const f = k => e => setForm(p => ({ ...p, [k]: e.target.value }))

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Record Payment</DialogTitle>
      <DialogContent>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{JSON.stringify(error)}</Alert>}
        <Box display="flex" flexDirection="column" gap={2} pt={1}>
          <TextField select label="Invoice (Unpaid)" value={form.invoice} onChange={handleInvoiceChange} required fullWidth>
            {invoices.length === 0
              ? <MenuItem disabled>No unpaid invoices</MenuItem>
              : invoices.map(inv => (
                <MenuItem key={inv.id} value={inv.id}>
                  {inv.invoice_number} — {inv.customer_name} — ${Number(inv.amount).toFixed(2)}
                </MenuItem>
              ))
            }
          </TextField>
          <TextField
            label="Amount" type="number" value={form.amount} onChange={f('amount')} required fullWidth
            InputProps={{ startAdornment: <InputAdornment position="start">$</InputAdornment> }}
          />
          <TextField label="Payment Date" type="date" value={form.payment_date} onChange={f('payment_date')} required fullWidth InputLabelProps={{ shrink: true }} />
          <TextField select label="Method" value={form.method} onChange={f('method')} fullWidth>
            {['bank_transfer', 'credit_card', 'cash', 'other'].map(m => (
              <MenuItem key={m} value={m}>{m.replace('_', ' ')}</MenuItem>
            ))}
          </TextField>
          <TextField label="Reference" value={form.reference} onChange={f('reference')} fullWidth placeholder="Transaction ID, check number, etc." />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : 'Record Payment'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default function PaymentsPage() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [dialogOpen, setDialogOpen] = useState(false)

  const load = () => {
    setLoading(true)
    paymentsAPI.list()
      .then(r => setRows(r.data.results || r.data))
      .catch(setError)
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const columns = [
    { key: 'id', label: 'Payment #', render: r => `PAY-${String(r.id).padStart(5, '0')}` },
    { key: 'invoice_number', label: 'Invoice' },
    { key: 'customer_name', label: 'Customer' },
    { key: 'amount', label: 'Amount', render: r => `$${Number(r.amount).toFixed(2)}`, align: 'right' },
    { key: 'payment_date', label: 'Date' },
    { key: 'method', label: 'Method', render: r => r.method.replace('_', ' ') },
    { key: 'reference', label: 'Reference' },
  ]

  return (
    <Box>
      <PageHeader
        title="Payments"
        subtitle="Record and view customer payments"
        action
        actionLabel="Record Payment"
        onAction={() => setDialogOpen(true)}
      />
      <ErrorAlert error={error} />
      <DataTable columns={columns} rows={rows} loading={loading} emptyMsg="No payments yet." />
      <PaymentDialog open={dialogOpen} onClose={() => setDialogOpen(false)} onSave={() => { setDialogOpen(false); load() }} />
    </Box>
  )
}
