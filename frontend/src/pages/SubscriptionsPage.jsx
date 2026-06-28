import React, { useEffect, useState } from 'react'
import {
  Box, Button, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, IconButton, Tooltip, Alert,
} from '@mui/material'
import { Edit, Delete } from '@mui/icons-material'
import { subscriptionsAPI, customersAPI, plansAPI } from '../api/services'
import { PageHeader, DataTable, StatusChip, ErrorAlert } from '../components/shared'

function SubscriptionDialog({ open, onClose, onSave, initial }) {
  const [form, setForm] = useState({ customer: '', plan: '', start_date: '', status: 'active' })
  const [customers, setCustomers] = useState([])
  const [plans, setPlans] = useState([])
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    customersAPI.list().then(r => setCustomers(r.data.results || r.data))
    plansAPI.list().then(r => setPlans(r.data.results || r.data))
  }, [])

  useEffect(() => {
    setForm(initial
      ? { customer: initial.customer, plan: initial.plan, start_date: initial.start_date, status: initial.status }
      : { customer: '', plan: '', start_date: new Date().toISOString().slice(0, 10), status: 'active' }
    )
    setError(null)
  }, [initial, open])

  const handleSave = async () => {
    setSaving(true)
    setError(null)
    try {
      if (initial?.id) await subscriptionsAPI.update(initial.id, form)
      else await subscriptionsAPI.create(form)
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
      <DialogTitle>{initial?.id ? 'Edit Subscription' : 'New Subscription'}</DialogTitle>
      <DialogContent>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{JSON.stringify(error)}</Alert>}
        <Box display="flex" flexDirection="column" gap={2} pt={1}>
          <TextField select label="Customer" value={form.customer} onChange={f('customer')} required fullWidth>
            {customers.map(c => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
          </TextField>
          <TextField select label="Plan" value={form.plan} onChange={f('plan')} required fullWidth>
            {plans.map(p => <MenuItem key={p.id} value={p.id}>{p.name} — ${Number(p.price).toFixed(2)}/mo</MenuItem>)}
          </TextField>
          <TextField label="Start Date" type="date" value={form.start_date} onChange={f('start_date')} required fullWidth InputLabelProps={{ shrink: true }} />
          {initial?.id && (
            <TextField select label="Status" value={form.status} onChange={f('status')} fullWidth>
              {['active', 'canceled', 'expired'].map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
            </TextField>
          )}
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : 'Save'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default function SubscriptionsPage() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState(null)

  const load = () => {
    setLoading(true)
    subscriptionsAPI.list()
      .then(r => setRows(r.data.results || r.data))
      .catch(setError)
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const columns = [
    { key: 'customer_name', label: 'Customer' },
    { key: 'plan_name', label: 'Plan' },
    { key: 'plan_price', label: 'Price', render: r => `$${Number(r.plan_price).toFixed(2)}/mo` },
    { key: 'start_date', label: 'Start Date' },
    { key: 'status', label: 'Status', render: r => <StatusChip status={r.status} /> },
    {
      key: 'actions', label: '', align: 'right',
      render: row => (
        <Tooltip title="Edit">
          <IconButton size="small" onClick={() => { setEditing(row); setDialogOpen(true) }}>
            <Edit fontSize="small" />
          </IconButton>
        </Tooltip>
      ),
    },
  ]

  return (
    <Box>
      <PageHeader title="Subscriptions" subtitle="Manage customer subscriptions" action actionLabel="New Subscription" onAction={() => { setEditing(null); setDialogOpen(true) }} />
      <ErrorAlert error={error} />
      <DataTable columns={columns} rows={rows} loading={loading} emptyMsg="No subscriptions yet." />
      <SubscriptionDialog open={dialogOpen} onClose={() => setDialogOpen(false)} onSave={() => { setDialogOpen(false); load() }} initial={editing} />
    </Box>
  )
}
