import React, { useEffect, useState } from 'react'
import { Grid, Box, Typography, Card, CardContent, Button, Alert } from '@mui/material'
import {
  Subscriptions, Receipt, TrendingUp, AccountBalance,
  Payment, PlayArrow,
} from '@mui/icons-material'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import { reportsAPI, invoicesAPI, accountingAPI } from '../api/services'
import { StatCard, ErrorAlert } from '../components/shared'
import { useAuth } from '../context/AuthContext'

export default function DashboardPage() {
  const { tenant } = useAuth()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [billingMsg, setBillingMsg] = useState('')
  const [revenueMsg, setRevenueMsg] = useState('')

  useEffect(() => {
    reportsAPI.dashboard()
      .then(r => setStats(r.data))
      .catch(setError)
      .finally(() => setLoading(false))
  }, [])

  const runBilling = async () => {
    try {
      const r = await invoicesAPI.runMonthly()
      setBillingMsg(r.data.message)
      const fresh = await reportsAPI.dashboard()
      setStats(fresh.data)
    } catch (e) {
      setBillingMsg('Error running billing: ' + (e?.response?.data?.detail || e.message))
    }
  }

  const recognizeRevenue = async () => {
    try {
      const r = await accountingAPI.recognizeRevenue()
      setRevenueMsg(r.data.message)
      const fresh = await reportsAPI.dashboard()
      setStats(fresh.data)
    } catch (e) {
      setRevenueMsg('Error: ' + (e?.response?.data?.detail || e.message))
    }
  }

  const fmt = (n) => `$${Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}`

  const chartData = stats ? [
    { name: 'Cash', value: stats.cash_balance },
    { name: 'Receivable', value: stats.accounts_receivable },
    { name: 'Revenue', value: stats.total_revenue },
  ] : []

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h5" fontWeight={700}>Dashboard</Typography>
          <Typography variant="body2" color="text.secondary">
            {tenant?.name} — Financial Overview
          </Typography>
        </Box>
        <Box display="flex" gap={1}>
          <Button variant="outlined" startIcon={<PlayArrow />} onClick={runBilling} size="small">
            Run Monthly Billing
          </Button>
          <Button variant="outlined" startIcon={<TrendingUp />} onClick={recognizeRevenue} size="small" color="success">
            Recognize Revenue
          </Button>
        </Box>
      </Box>

      {billingMsg && <Alert severity="info" onClose={() => setBillingMsg('')} sx={{ mb: 2 }}>{billingMsg}</Alert>}
      {revenueMsg && <Alert severity="success" onClose={() => setRevenueMsg('')} sx={{ mb: 2 }}>{revenueMsg}</Alert>}
      <ErrorAlert error={error} />

      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Active Subscriptions"
            value={loading ? '—' : stats?.active_subscriptions}
            icon={<Subscriptions />}
            color="primary.main"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Revenue"
            value={loading ? '—' : fmt(stats?.total_revenue)}
            subtitle="Recognized revenue"
            icon={<TrendingUp />}
            color="success.main"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Unpaid Invoices"
            value={loading ? '—' : stats?.unpaid_invoices}
            subtitle={loading ? '' : fmt(stats?.unpaid_amount) + ' outstanding'}
            icon={<Receipt />}
            color="warning.main"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Cash Balance"
            value={loading ? '—' : fmt(stats?.cash_balance)}
            subtitle="Cash in ledger"
            icon={<AccountBalance />}
            color="secondary.main"
          />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="subtitle1" fontWeight={600} mb={2}>
                Financial Position
              </Typography>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={chartData} barSize={48}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 13 }} />
                  <YAxis tick={{ fontSize: 12 }} tickFormatter={v => `$${v.toLocaleString()}`} />
                  <Tooltip formatter={v => [`$${Number(v).toLocaleString('en-US', { minimumFractionDigits: 2 })}`, '']} />
                  <Bar dataKey="value" fill="#2563EB" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="subtitle1" fontWeight={600} mb={2}>
                Quick Actions
              </Typography>
              <Box display="flex" flexDirection="column" gap={1.5}>
                {[
                  { label: 'Run Monthly Billing', desc: 'Generate invoices for active subscriptions', action: runBilling, color: 'primary' },
                  { label: 'Recognize Revenue', desc: 'Move deferred → earned revenue', action: recognizeRevenue, color: 'success' },
                ].map(item => (
                  <Box
                    key={item.label}
                    p={2}
                    borderRadius={2}
                    border="1px solid"
                    borderColor="divider"
                    sx={{ cursor: 'pointer', '&:hover': { bgcolor: 'grey.50' } }}
                    onClick={item.action}
                  >
                    <Typography variant="body2" fontWeight={600}>{item.label}</Typography>
                    <Typography variant="caption" color="text.secondary">{item.desc}</Typography>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}
