import React from 'react'
import {
  Card, CardContent, Typography, Box, Chip, Button,
  Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, Paper, CircularProgress, Alert,
} from '@mui/material'
import { Add } from '@mui/icons-material'

export function StatCard({ title, value, subtitle, icon, color = 'primary.main', trend }) {
  return (
    <Card>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Typography variant="body2" color="text.secondary" gutterBottom>{title}</Typography>
            <Typography variant="h4" fontWeight={700} color={color}>{value}</Typography>
            {subtitle && <Typography variant="caption" color="text.secondary">{subtitle}</Typography>}
          </Box>
          {icon && (
            <Box sx={{ bgcolor: `${color}15`, borderRadius: 2, p: 1.5, color }}>
              {icon}
            </Box>
          )}
        </Box>
      </CardContent>
    </Card>
  )
}

export function PageHeader({ title, subtitle, action, actionLabel, onAction }) {
  return (
    <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={3}>
      <Box>
        <Typography variant="h5" fontWeight={700}>{title}</Typography>
        {subtitle && <Typography variant="body2" color="text.secondary" mt={0.5}>{subtitle}</Typography>}
      </Box>
      {action && (
        <Button variant="contained" startIcon={<Add />} onClick={onAction}>
          {actionLabel || 'Add New'}
        </Button>
      )}
    </Box>
  )
}

export function StatusChip({ status }) {
  const map = {
    active:    { color: 'success', label: 'Active' },
    canceled:  { color: 'error',   label: 'Canceled' },
    expired:   { color: 'default', label: 'Expired' },
    paid:      { color: 'success', label: 'Paid' },
    sent:      { color: 'warning', label: 'Sent' },
    draft:     { color: 'default', label: 'Draft' },
    overdue:   { color: 'error',   label: 'Overdue' },
    void:      { color: 'default', label: 'Void' },
  }
  const s = map[status] || { color: 'default', label: status }
  return <Chip label={s.label} color={s.color} size="small" />
}

export function DataTable({ columns, rows, loading, emptyMsg = 'No records found.' }) {
  if (loading) return <Box display="flex" justifyContent="center" p={4}><CircularProgress /></Box>
  return (
    <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
      <Table size="small">
        <TableHead>
          <TableRow sx={{ bgcolor: 'grey.50' }}>
            {columns.map(col => (
              <TableCell key={col.key} sx={{ fontWeight: 600, fontSize: 13 }} align={col.align || 'left'}>
                {col.label}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columns.length} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                {emptyMsg}
              </TableCell>
            </TableRow>
          ) : (
            rows.map((row, i) => (
              <TableRow key={row.id || i} hover>
                {columns.map(col => (
                  <TableCell key={col.key} align={col.align || 'left'}>
                    {col.render ? col.render(row) : row[col.key]}
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </TableContainer>
  )
}

export function ErrorAlert({ error }) {
  if (!error) return null
  const msg = error?.response?.data
    ? JSON.stringify(error.response.data)
    : error?.message || 'An error occurred'
  return <Alert severity="error" sx={{ mb: 2 }}>{msg}</Alert>
}
