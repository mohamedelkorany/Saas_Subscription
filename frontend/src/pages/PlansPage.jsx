import React, { useEffect, useState } from 'react'
import {
  Box, Button, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, IconButton, Tooltip, Alert, InputAdornment,
} from '@mui/material'
import { Edit, Delete } from '@mui/icons-material'
import { plansAPI } from '../api/services'
import { PageHeader, DataTable, ErrorAlert } from '../components/shared'

function PlanDialog({ open, onClose, onSave, initial }) {
  const [form, setForm] = useState({ name: '', description: '', price: '', billing_cycle: 'monthly' })
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setForm(initial || { name: '', description: '', price: '', billing_cycle: 'monthly' })
    setError(null)
  }, [initial, open])

  const handleSave = async () => {
    setSaving(true)
    setError(null)
    try {
      if (initial?.id) await plansAPI.update(initial.id, form)
      else await plansAPI.create(form)
      onSave()
    } catch (e) {
      setError(e?.response?.data || { detail: e.message })
    } finally {
      setSaving(false)
    }
  }

  const f = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }))

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{initial?.id ? 'Edit Plan' : 'New Subscription Plan'}</DialogTitle>
      <DialogContent>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{JSON.stringify(error)}</Alert>}
        <Box display="flex" flexDirection="column" gap={2} pt={1}>
          <TextField label="Plan Name" value={form.name} onChange={f('name')} required fullWidth />
          <TextField label="Description" value={form.description} onChange={f('description')} fullWidth multiline rows={2} />
          <TextField
            label="Monthly Price"
            type="number"
            value={form.price}
            onChange={f('price')}
            required fullWidth
            InputProps={{ startAdornment: <InputAdornment position="start">$</InputAdornment> }}
          />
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

export default function PlansPage() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState(null)

  const load = () => {
    setLoading(true)
    plansAPI.list()
      .then(r => setRows(r.data.results || r.data))
      .catch(setError)
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const handleDelete = async (id) => {
    if (!confirm('Delete this plan?')) return
    try { await plansAPI.delete(id); load() }
    catch (e) { alert(e?.response?.data?.detail || 'Cannot delete plan with active subscriptions.') }
  }

  const columns = [
    { key: 'name', label: 'Plan Name' },
    { key: 'price', label: 'Price', render: r => `$${Number(r.price).toFixed(2)}/mo` },
    { key: 'billing_cycle', label: 'Billing' },
    { key: 'is_active', label: 'Status', render: r => r.is_active ? 'Active' : 'Inactive' },
    {
      key: 'actions', label: '', align: 'right',
      render: row => (
        <Box display="flex" justifyContent="flex-end" gap={0.5}>
          <Tooltip title="Edit">
            <IconButton size="small" onClick={() => { setEditing(row); setDialogOpen(true) }}>
              <Edit fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete">
            <IconButton size="small" color="error" onClick={() => handleDelete(row.id)}>
              <Delete fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    },
  ]

  return (
    <Box>
      <PageHeader title="Subscription Plans" subtitle="Define your pricing tiers" action actionLabel="Add Plan" onAction={() => { setEditing(null); setDialogOpen(true) }} />
      <ErrorAlert error={error} />
      <DataTable columns={columns} rows={rows} loading={loading} emptyMsg="No plans yet. Create your first plan." />
      <PlanDialog open={dialogOpen} onClose={() => setDialogOpen(false)} onSave={() => { setDialogOpen(false); load() }} initial={editing} />
    </Box>
  )
}
