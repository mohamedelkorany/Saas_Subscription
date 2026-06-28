import {
  Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, Paper, CircularProgress, Box, Typography, Chip
} from '@mui/material'

const STATUS_COLORS = {
  active: 'success', canceled: 'error', expired: 'default',
  paid: 'success', sent: 'warning', overdue: 'error', draft: 'default', void: 'default',
}

export function StatusChip({ status }) {
  return (
    <Chip
      label={status}
      color={STATUS_COLORS[status] || 'default'}
      size="small"
      sx={{ textTransform: 'capitalize', fontWeight: 600 }}
    />
  )
}

export default function DataTable({ columns, rows, loading, emptyMessage = 'No records found.' }) {
  if (loading) return (
    <Box display="flex" justifyContent="center" p={4}>
      <CircularProgress />
    </Box>
  )

  return (
    <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #E0E0E0', borderRadius: 2 }}>
      <Table>
        <TableHead>
          <TableRow sx={{ bgcolor: '#F8F9FA' }}>
            {columns.map((col) => (
              <TableCell key={col.key} sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.75rem',
                textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                {col.label}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columns.length} align="center" sx={{ py: 6 }}>
                <Typography color="text.secondary">{emptyMessage}</Typography>
              </TableCell>
            </TableRow>
          ) : rows.map((row, i) => (
            <TableRow key={row.id || i} hover>
              {columns.map((col) => (
                <TableCell key={col.key}>
                  {col.render ? col.render(row[col.key], row) : row[col.key] ?? '—'}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  )
}
