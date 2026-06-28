import { useState, useCallback } from 'react'
import { Box, Button, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Alert, Chip } from '@mui/material'
import { Add } from '@mui/icons-material'
import { tenantsAPI } from '../../api/endpoints'
import { useApi } from '../../hooks/useApi'
import DataTable from '../../components/DataTable'
import PageHeader from '../../components/PageHeader'

export default function TenantsPage() {
  const { data, loading, execute: reload } = useApi(useCallback(() => tenantsAPI.list(), []))
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ name: '', slug: '', email: '', admin_email: '', admin_password: '', admin_first_name: '', admin_last_name: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async () => {
    setSaving(true); setError('')
    try {
      await tenantsAPI.create(form)
      setOpen(false)
      setForm({ name: '', slug: '', email: '', admin_email: '', admin_password: '', admin_first_name: '', admin_last_name: '' })
      reload()
    } catch (err) {
      setError(JSON.stringify(err.response?.data || 'Failed to create tenant'))
    } finally { setSaving(false) }
  }

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'slug', label: 'Slug' },
    { key: 'email', label: 'Email' },
    { key: 'is_active', label: 'Status', render: (v) => <Chip label={v ? 'Active' : 'Inactive'} color={v ? 'success' : 'default'} size="small" /> },
    { key: 'created_at', label: 'Created', render: (v) => new Date(v).toLocaleDateString() },
  ]

  return (
    <Box>
      <PageHeader title="Tenants" subtitle="Manage all platform tenants (superuser only)"
        action={() => setOpen(true)} actionLabel="New Tenant" actionIcon={<Add />} />
      <DataTable columns={columns} rows={data?.results || data || []} loading={loading} />

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle fontWeight={700}>Create New Tenant</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          {[
            { field: 'name', label: 'Company Name' },
            { field: 'slug', label: 'Slug (URL-safe identifier)' },
            { field: 'email', label: 'Company Email' },
          ].map(({ field, label }) => (
            <TextField key={field} fullWidth label={label} margin="dense" value={form[field]}
              onChange={(e) => setForm({ ...form, [field]: e.target.value })} />
          ))}
          <Box mt={2} mb={1} sx={{ borderTop: '1px solid #E0E0E0', pt: 2 }}>
            <Alert severity="info" sx={{ mb: 1 }}>Admin user will be created automatically</Alert>
          </Box>
          {[
            { field: 'admin_first_name', label: 'Admin First Name' },
            { field: 'admin_last_name', label: 'Admin Last Name' },
            { field: 'admin_email', label: 'Admin Email' },
            { field: 'admin_password', label: 'Admin Password', type: 'password' },
          ].map(({ field, label, type }) => (
            <TextField key={field} fullWidth label={label} margin="dense" type={type || 'text'}
              value={form[field]} onChange={(e) => setForm({ ...form, [field]: e.target.value })} />
          ))}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit} disabled={saving} disableElevation>
            {saving ? 'Creating...' : 'Create Tenant'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
