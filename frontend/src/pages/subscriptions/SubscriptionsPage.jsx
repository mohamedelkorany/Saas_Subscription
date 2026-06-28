import { useState, useCallback } from 'react'
import { Box, Button, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Alert, MenuItem, IconButton, Tooltip } from '@mui/material'
import { Add, Edit } from '@mui/icons-material'
import { subscriptionsAPI, customersAPI, plansAPI } from '../../api/endpoints'
import { useApi } from '../../hooks/useApi'
import DataTable from '../../components/DataTable'
import PageHeader from '../../components/PageHeader'
import { StatusChip } from '../../components/DataTable'

const EMPTY = { customer: '', plan: '', start_date: new Date().toISOString().split('T')[0], status: 'active' }

export default function SubscriptionsPage() {
  const { data, loading, execute: reload } = useApi(useCallback(() => subscriptionsAPI.list(), []))
  const { data: customers } = useApi(useCallback(() => customersAPI.list(), []))
  const { data: plans } = useApi(useCallback(() => plansAPI.list(), []))
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const openCreate = () => { setEditing(null); setForm(EMPTY); setError(''); setOpen(true) }
  const openEdit = (row) => {
    setEditing(row)
    setForm({ customer: row.customer, plan: row.plan, start_date: row.start_date, status: row.status })
    setError(''); setOpen(true)
  }

  const handleSubmit = async () => {
    setSaving(true); setError('')
    try {
      if (editing) await subscriptionsAPI.update(editing.id, form)
      else await subscriptionsAPI.create(form)
      setOpen(false); reload()
    } catch (err) {
      setError(JSON.stringify(err.response?.data || 'Failed'))
    } finally { setSaving(false) }
  }

  const customerList = customers?.results || customers || []
  const planList = plans?.results || plans || []

  const columns = [
    { key: 'customer_name', label: 'Customer' },
    { key: 'plan_name', label: 'Plan' },
    { key: 'plan_price', label: 'Price', render: (v) => `$${parseFloat(v || 0).toFixed(2)}/mo` },
    { key: 'status', label: 'Status', render: (v) => <StatusChip status={v} /> },
    { key: 'start_date', label: 'Start Date', render: (v) => new Date(v).toLocaleDateString() },
    { key: 'actions', label: '', render: (_, row) => (
      <Tooltip title="Edit Status"><IconButton size="small" onClick={() => openEdit(row)}><Edit fontSize="small" /></IconButton></Tooltip>
    )},
  ]

  return (
    <Box>
      <PageHeader title="Subscriptions" subtitle="Manage customer subscriptions"
        action={openCreate} actionLabel="New Subscription" actionIcon={<Add />} />
      <DataTable columns={columns} rows={data?.results || data || []} loading={loading} />

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle fontWeight={700}>{editing ? 'Edit Subscription' : 'New Subscription'}</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          {!editing && (
            <>
              <TextField select fullWidth label="Customer" margin="dense" value={form.customer}
                onChange={(e) => setForm({ ...form, customer: e.target.value })}>
                {customerList.map((c) => <MenuItem key={c.id} value={c.id}>{c.name} ({c.email})</MenuItem>)}
              </TextField>
              <TextField select fullWidth label="Plan" margin="dense" value={form.plan}
                onChange={(e) => setForm({ ...form, plan: e.target.value })}>
                {planList.map((p) => <MenuItem key={p.id} value={p.id}>{p.name} — ${parseFloat(p.price).toFixed(2)}/mo</MenuItem>)}
              </TextField>
              <TextField fullWidth label="Start Date" margin="dense" type="date" value={form.start_date}
                onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                InputLabelProps={{ shrink: true }} />
            </>
          )}
          {editing && (
            <TextField select fullWidth label="Status" margin="dense" value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}>
              {['active', 'canceled', 'expired'].map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
            </TextField>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit} disabled={saving} disableElevation>
            {saving ? 'Saving...' : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
