import { useCallback } from 'react'
import { Grid, Card, CardContent, Typography, Box, Button, Divider, Alert } from '@mui/material'
import { People, Subscriptions, Receipt, AttachMoney, AccountBalance, TrendingUp } from '@mui/icons-material'
import { reportsAPI, invoicesAPI, accountingAPI } from '../../api/endpoints'
import { useApi } from '../../hooks/useApi'
import { useAuth } from '../../context/AuthContext'

function StatCard({ label, value, icon, color, prefix = '', suffix = '' }) {
  return (
    <Card elevation={0} sx={{ border: '1px solid #E0E0E0', borderRadius: 2, height: '100%' }}>
      <CardContent sx={{ p: 3 }}>
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
          <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: `${color}.50` || '#F0F0F0' }}>
            <Box sx={{ color: `${color}.main` }}>{icon}</Box>
          </Box>
        </Box>
        <Typography variant="h4" fontWeight={800} color="text.primary">
          {prefix}{typeof value === 'number' ? value.toLocaleString('en-US', { maximumFractionDigits: 2 }) : (value ?? '—')}{suffix}
        </Typography>
        <Typography variant="body2" color="text.secondary" mt={0.5} fontWeight={500}>{label}</Typography>
      </CardContent>
    </Card>
  )
}

export default function DashboardPage() {
  const { tenant, user } = useAuth()
  const { data, loading, error, execute: reload } = useApi(reportsAPI.dashboard)

  const handleRunBilling = async () => {
    try {
      await invoicesAPI.runMonthly()
      reload()
      alert('Monthly billing run complete!')
    } catch (err) {
      alert(err.response?.data?.message || 'Billing run failed')
    }
  }

  const handleRecognizeRevenue = async () => {
    try {
      const res = await accountingAPI.recognizeRevenue()
      reload()
      alert(res.data.message)
    } catch (err) {
      alert('Revenue recognition failed')
    }
  }

  return (
    <Box>
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
        <Box>
          <Typography variant="h5" fontWeight={700}>Dashboard</Typography>
          <Typography color="text.secondary" variant="body2">
            {tenant?.name || 'Your'} workspace overview
          </Typography>
        </Box>
        <Box display="flex" gap={1}>
          <Button variant="outlined" onClick={handleRunBilling} size="small">Run Monthly Billing</Button>
          <Button variant="outlined" color="secondary" onClick={handleRecognizeRevenue} size="small">
            Recognize Revenue
          </Button>
        </Box>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Grid container spacing={2.5} mb={3}>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard label="Active Subscriptions" value={data?.active_subscriptions}
            icon={<Subscriptions />} color="primary" />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard label="Total Customers" value={data?.total_customers}
            icon={<People />} color="secondary" />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard label="Unpaid Invoices" value={data?.unpaid_invoices_count}
            icon={<Receipt />} color="warning" />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard label="Outstanding AR" value={data?.unpaid_invoices_amount}
            icon={<AttachMoney />} color="error" prefix="$" />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard label="Earned Revenue" value={data?.total_revenue}
            icon={<TrendingUp />} color="success" prefix="$" />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard label="Cash Balance" value={data?.total_cash}
            icon={<AccountBalance />} color="info" prefix="$" />
        </Grid>
      </Grid>

      <Card elevation={0} sx={{ border: '1px solid #E0E0E0', borderRadius: 2 }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight={700} mb={1}>Accounting Workflow</Typography>
          <Typography variant="body2" color="text.secondary" mb={2}>
            The platform uses double-entry bookkeeping. Follow this sequence each month:
          </Typography>
          <Box display="flex" flexDirection={{ xs: 'column', md: 'row' }} gap={1} alignItems="center">
            {[
              { step: '1', label: 'Create Subscriptions', desc: 'Assign customers to plans' },
              { step: '2', label: 'Run Monthly Billing', desc: 'DR Accounts Receivable / CR Deferred Revenue' },
              { step: '3', label: 'Record Payments', desc: 'DR Cash / CR Accounts Receivable' },
              { step: '4', label: 'Recognize Revenue', desc: 'DR Deferred Revenue / CR Subscription Revenue' },
            ].map((s, i, arr) => (
              <Box key={s.step} display="flex" alignItems="center" gap={1} flex={1}>
                <Box sx={{ p: 2, border: '1px solid #E0E0E0', borderRadius: 2, flex: 1, textAlign: 'center' }}>
                  <Typography variant="caption" color="primary" fontWeight={700}>STEP {s.step}</Typography>
                  <Typography variant="body2" fontWeight={600}>{s.label}</Typography>
                  <Typography variant="caption" color="text.secondary">{s.desc}</Typography>
                </Box>
                {i < arr.length - 1 && <Typography color="text.secondary" sx={{ display: { xs: 'none', md: 'block' } }}>→</Typography>}
              </Box>
            ))}
          </Box>
        </CardContent>
      </Card>
    </Box>
  )
}
