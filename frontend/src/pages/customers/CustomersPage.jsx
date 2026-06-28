import { useState, useCallback } from 'react'
import { Box, Button, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Alert, IconButton, Tooltip } from '@mui/material'
import { Add, Edit, Delete } from '@mui/icons-material'
import { customersAPI } from '../../api/endpoints'
import { useApi } from '../../hooks/useApi'
import DataTable from '../../components/DataTable'
import PageHeader from '../../components/PageHeader'

const EMPTY = { name: '', email: '', phone: '' }

export default function CustomersPage() {
  const { data, loading, execute: reload } = useApi(useCallback(() => customersAPI.list(), []))
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const openCreate = () => { setEditing(null); setForm(EMPTY); setError(''); setOpen(true) }
  const openEdit = (row) => { setEditing(row); setForm({ name: row.name, email: row.email, phone: row.phone || '' }); setError(''); setOpen(true) }

  const handleSubmit = async () => {
    setSaving(true); setError('')
    try {
      if (editing) await customersAPI.update(editing.id, form)
      else await customersAPI.create(form)
      setOpen(false); reload()
    } catch (err) {
      setError(JSON.stringify(err.response?.data || 'Failed'))
    } finally { setSaving(false) }
  }

  const handleDelete = async (row) => {
    if (!confirm(`Delete customer "${row.name}"?`)) return
    await customersAPI.delete(row.id); reload()
  }

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    { key: 'created_at', label: 'Created', render: (v) => new Date(v).toLocaleDateString() },
    { key: 'actions', label: '', render: (_, row) => (
      <Box>
        <Tooltip title="Edit"><IconButton size="small" onClick={() => openEdit(row)}><Edit fontSize="small" /></IconButton></Tooltip>
        <Tooltip title="Delete"><IconButton size="small" color="error" onClick={() => handleDelete(row)}><Delete fontSize="small" /></IconButton></Tooltip>
      </Box>
    )},
  ]

  const rows = data?.results || data || []

  return (
    <Box>
      <PageHeader title="Customers" subtitle={`${rows.length} customer(s)`}
        action={openCreate} actionLabel="Add Customer" actionIcon={<Add />} />
      <DataTable columns={columns} rows={rows} loading={loading} />

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle fontWeight={700}>{editing ? 'Edit Customer' : 'Add Customer'}</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <TextField fullWidth label="Name" margin="dense" value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <TextField fullWidth label="Email" margin="dense" type="email" value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <TextField fullWidth label="Phone" margin="dense" value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })} />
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
