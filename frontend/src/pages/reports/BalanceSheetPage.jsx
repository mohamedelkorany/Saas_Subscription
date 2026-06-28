import { useCallback } from 'react'
import { Box, Card, CardContent, Typography, Grid, Alert, Chip, Divider } from '@mui/material'
import { reportsAPI } from '../../api/endpoints'
import { useApi } from '../../hooks/useApi'
import PageHeader from '../../components/PageHeader'

function Section({ title, rows, total, totalLabel }) {
  return (
    <Box mb={3}>
      <Typography variant="overline" color="text.secondary" fontWeight={700}>{title}</Typography>
      {rows.map(({ label, value }) => (
        <Box key={label} display="flex" justifyContent="space-between" py={1} px={2}>
          <Typography variant="body2" color="text.secondary">{label}</Typography>
          <Typography variant="body2" fontWeight={500}>
            ${typeof value === 'number' ? value.toLocaleString('en-US', { minimumFractionDigits: 2 }) : '0.00'}
          </Typography>
        </Box>
      ))}
      <Divider sx={{ my: 1 }} />
      <Box display="flex" justifyContent="space-between" py={1} px={2}
        sx={{ bgcolor: 'grey.50', borderRadius: 1 }}>
        <Typography variant="subtitle2" fontWeight={700}>{totalLabel}</Typography>
        <Typography variant="subtitle2" fontWeight={700}>
          ${typeof total === 'number' ? total.toLocaleString('en-US', { minimumFractionDigits: 2 }) : '0.00'}
        </Typography>
      </Box>
    </Box>
  )
}

export default function BalanceSheetPage() {
  const { data, loading, error } = useApi(useCallback(() => reportsAPI.balanceSheet(), []))

  return (
    <Box>
      <PageHeader title="Balance Sheet" subtitle="Financial position snapshot" />
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card elevation={0} sx={{ border: '1px solid #E0E0E0', borderRadius: 2 }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6" fontWeight={700}>Balance Sheet</Typography>
                {data?.tenant && <Chip label={data.tenant} color="primary" size="small" />}
              </Box>
              <Divider sx={{ mb: 2 }} />

              <Section
                title="Assets"
                rows={[
                  { label: 'Cash', value: data?.assets?.cash },
                  { label: 'Accounts Receivable', value: data?.assets?.accounts_receivable },
                ]}
                total={data?.assets?.total_assets}
                totalLabel="Total Assets"
              />

              <Section
                title="Liabilities"
                rows={[{ label: 'Deferred Revenue', value: data?.liabilities?.deferred_revenue }]}
                total={data?.liabilities?.total_liabilities}
                totalLabel="Total Liabilities"
              />

              <Section
                title="Equity"
                rows={[{ label: 'Retained Earnings', value: data?.equity?.retained_earnings }]}
                total={data?.equity?.total_equity}
                totalLabel="Total Equity"
              />

              <Box display="flex" justifyContent="space-between" py={2} px={2}
                sx={{ bgcolor: 'primary.50', borderRadius: 1, border: '2px solid', borderColor: 'primary.200' }}>
                <Typography variant="subtitle1" fontWeight={800}>Total Liabilities & Equity</Typography>
                <Typography variant="subtitle1" fontWeight={800} color="primary">
                  ${(data?.total_liabilities_and_equity || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card elevation={0} sx={{ border: '1px solid #E0E0E0', borderRadius: 2 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={700} mb={2}>Key Metrics</Typography>
              {[
                { label: 'Active Subscriptions', value: data?.metrics?.active_subscriptions },
                { label: 'Unpaid Invoices', value: data?.metrics?.unpaid_invoices_count },
                { label: 'Outstanding AR', value: data?.metrics?.unpaid_invoices_amount, currency: true },
              ].map(({ label, value, currency }) => (
                <Box key={label} display="flex" justifyContent="space-between" py={1.5}
                  sx={{ borderBottom: '1px solid #F0F0F0' }}>
                  <Typography variant="body2" color="text.secondary">{label}</Typography>
                  <Typography variant="body2" fontWeight={700}>
                    {currency ? `$${(value || 0).toFixed(2)}` : value ?? '—'}
                  </Typography>
                </Box>
              ))}
            </CardContent>
          </Card>

          <Card elevation={0} sx={{ border: '1px solid #E0E0E0', borderRadius: 2, mt: 2 }}>
            <CardContent>
              <Typography variant="subtitle2" fontWeight={700} mb={1}>Accounting Equation</Typography>
              <Typography variant="caption" color="text.secondary" display="block" mb={1}>
                <strong>Assets = Liabilities + Equity</strong>
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Cash + AR = Deferred Revenue + Retained Earnings
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}
