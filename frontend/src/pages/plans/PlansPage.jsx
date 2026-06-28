import { useState, useCallback } from 'react'
import { Box, Button, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Alert, IconButton, Tooltip, Chip } from '@mui/material'
import { Add, Edit, Delete } from '@mui/icons-material'
import { plansAPI } from '../../api/endpoints'
import { useApi } from '../../hooks/useApi'
import DataTable from '../../components/DataTable'
import PageHeader from '../../components/PageHeader'

const EMPTY = { name: '', description: '', price: '', billing_cycle: 'monthly' }

export default function PlansPage() {
  const { data, loading, execute: reload } = useApi(useCallback(() => plansAPI.list(), []))
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const openCreate = () => { setEditing(null); setForm(EMPTY); setError(''); setOpen(true) }
  const openEdit = (row) => {
    setEditing(row)
    setForm({ name: row.name, description: row.description || '', price: row.price, billing_cycle: row.billing_cycle })
    setError(''); setOpen(true)
  }

  const handleSubmit = async () => {
    setSaving(true); setError('')
    try {
      if (editing) await plansAPI.update(editing.id, form)
      else await plansAPI.create(form)
      setOpen(false); reload()
    } catch (err) {
      setError(JSON.stringify(err.response?.data || 'Failed'))
    } finally { setSaving(false) }
  }

  const handleDelete = async (row) => {
    if (!confirm(`Delete plan "${row.name}"?`)) return
    try { await plansAPI.delete(row.id); reload() }
    catch { alert('Cannot delete — plan may be in use by active subscriptions') }
  }

  const columns = [
    { key: 'name', label: 'Plan Name' },
    { key: 'price', label: 'Price', render: (v) => `$${parseFloat(v).toFixed(2)}` },
    { key: 'billing_cycle', label: 'Billing', render: (v) => <Chip label={v} size="small" color="primary" variant="outlined" /> },
    { key: 'is_active', label: 'Status', render: (v) => <Chip label={v ? 'Active' : 'Inactive'} color={v ? 'success' : 'default'} size="small" /> },
    { key: 'actions', label: '', render: (_, row) => (
      <Box>
        <Tooltip title="Edit"><IconButton size="small" onClick={() => openEdit(row)}><Edit fontSize="small" /></IconButton></Tooltip>
        <Tooltip title="Delete"><IconButton size="small" color="error" onClick={() => handleDelete(row)}><Delete fontSize="small" /></IconButton></Tooltip>
      </Box>
    )},
  ]

  return (
    <Box>
      <PageHeader title="Subscription Plans" subtitle="Define pricing plans for your customers"
        action={openCreate} actionLabel="New Plan" actionIcon={<Add />} />
      <DataTable columns={columns} rows={data?.results || data || []} loading={loading} />

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle fontWeight={700}>{editing ? 'Edit Plan' : 'New Plan'}</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <TextField fullWidth label="Plan Name" margin="dense" value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <TextField fullWidth label="Description" margin="dense" multiline rows={2} value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <TextField fullWidth label="Monthly Price ($)" margin="dense" type="number" value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })} />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit} disabled={saving} disableElevation>
            {saving ? 'Saving...' : 'Save Plan'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
