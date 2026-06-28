import { useCallback } from 'react'
import { Box, Card, CardContent, Typography, Grid, Alert, Chip, Divider } from '@mui/material'
import { reportsAPI } from '../../api/endpoints'
import { useApi } from '../../hooks/useApi'
import PageHeader from '../../components/PageHeader'

function ReportRow({ label, value, highlight, indent }) {
  return (
    <Box display="flex" justifyContent="space-between" alignItems="center"
      py={1.5} px={indent ? 4 : 2}
      sx={highlight ? { bgcolor: 'primary.50', borderRadius: 1, fontWeight: 700 } : {}}>
      <Typography variant={highlight ? 'subtitle1' : 'body2'} fontWeight={highlight ? 700 : 400} color={indent ? 'text.secondary' : 'text.primary'}>
        {label}
      </Typography>
      <Typography variant={highlight ? 'subtitle1' : 'body2'} fontWeight={highlight ? 700 : 500}
        color={value >= 0 ? 'success.main' : 'error.main'}>
        ${typeof value === 'number' ? value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00'}
      </Typography>
    </Box>
  )
}

export default function IncomeStatementPage() {
  const { data, loading, error } = useApi(useCallback(() => reportsAPI.incomeStatement(), []))

  return (
    <Box>
      <PageHeader title="Income Statement" subtitle="Recognized subscription revenue" />
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card elevation={0} sx={{ border: '1px solid #E0E0E0', borderRadius: 2 }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6" fontWeight={700}>Income Statement</Typography>
                {data?.tenant && <Chip label={data.tenant} color="primary" size="small" />}
              </Box>
              <Divider sx={{ mb: 2 }} />

              <Typography variant="overline" color="text.secondary" fontWeight={700}>Revenue</Typography>
              <ReportRow label="Subscription Revenue" value={data?.revenues?.subscription_revenue || 0} indent />
              <Divider sx={{ my: 1 }} />
              <ReportRow label="Total Revenue" value={data?.total_revenue || 0} highlight />
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card elevation={0} sx={{ border: '1px solid #E0E0E0', borderRadius: 2 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={700} mb={2}>Details</Typography>
              {[
                { label: 'Paid Invoices', value: data?.details?.paid_invoices_count },
                { label: 'Revenue Recognized', value: data?.details?.revenue_recognized_count },
                { label: 'Pending Recognition', value: data?.details?.pending_recognition_count },
              ].map(({ label, value }) => (
                <Box key={label} display="flex" justifyContent="space-between" py={1}>
                  <Typography variant="body2" color="text.secondary">{label}</Typography>
                  <Typography variant="body2" fontWeight={600}>{value ?? '—'}</Typography>
                </Box>
              ))}
              <Divider sx={{ my: 1 }} />
              <Box display="flex" justifyContent="space-between" py={1}>
                <Typography variant="body2" color="text.secondary">Pending Amount</Typography>
                <Typography variant="body2" fontWeight={600} color="warning.main">
                  ${(data?.details?.pending_recognition_amount || 0).toFixed(2)}
                </Typography>
              </Box>
            </CardContent>
          </Card>

          <Card elevation={0} sx={{ border: '1px solid #E0E0E0', borderRadius: 2, mt: 2 }}>
            <CardContent>
              <Typography variant="subtitle2" fontWeight={700} mb={1}>Accounting Note</Typography>
              <Typography variant="caption" color="text.secondary" display="block">
                Revenue is only recognized after running the <strong>Recognize Revenue</strong> action.
                Until then, payments sit in <strong>Deferred Revenue</strong> (a liability).
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}
