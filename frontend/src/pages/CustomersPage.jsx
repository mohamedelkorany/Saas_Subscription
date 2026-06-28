import React, { useEffect, useState } from 'react'
import {
  Box, Button, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, IconButton, Tooltip, Alert,
} from '@mui/material'
import { Edit, Delete } from '@mui/icons-material'
import { customersAPI } from '../api/services'
import { PageHeader, DataTable, ErrorAlert } from '../components/shared'

function CustomerDialog({ open, onClose, onSave, initial }) {
  const [form, setForm] = useState({ name: '', email: '', phone: '' })
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setForm(initial || { name: '', email: '', phone: '' })
    setError(null)
  }, [initial, open])

  const handleSave = async () => {
    setSaving(true)
    setError(null)
    try {
      if (initial?.id) {
        await customersAPI.update(initial.id, form)
      } else {
        await customersAPI.create(form)
      }
      onSave()
    } catch (e) {
      setError(e?.response?.data || { detail: e.message })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{initial?.id ? 'Edit Customer' : 'New Customer'}</DialogTitle>
      <DialogContent>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{JSON.stringify(error)}</Alert>}
        <Box display="flex" flexDirection="column" gap={2} pt={1}>
          <TextField label="Full Name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required fullWidth />
          <TextField label="Email" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required fullWidth />
          <TextField label="Phone" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} fullWidth />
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

export default function CustomersPage() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState(null)

  const load = () => {
    setLoading(true)
    customersAPI.list()
      .then(r => setRows(r.data.results || r.data))
      .catch(setError)
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const handleDelete = async (id) => {
    if (!confirm('Delete this customer?')) return
    await customersAPI.delete(id)
    load()
  }

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    { key: 'created_at', label: 'Created', render: r => new Date(r.created_at).toLocaleDateString() },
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
      <PageHeader
        title="Customers"
        subtitle="Manage your customer accounts"
        action
        actionLabel="Add Customer"
        onAction={() => { setEditing(null); setDialogOpen(true) }}
      />
      <ErrorAlert error={error} />
      <DataTable columns={columns} rows={rows} loading={loading} emptyMsg="No customers yet. Add your first customer." />
      <CustomerDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onSave={() => { setDialogOpen(false); load() }}
        initial={editing}
      />
    </Box>
  )
}
