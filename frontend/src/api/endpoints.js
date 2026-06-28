import api from './client'

// ─── Auth ─────────────────────────────────────────────────────────────────
export const authAPI = {
  login: (data) => api.post('/auth/login/', data),
  me: () => api.get('/auth/users/me/'),
}

// ─── Tenants ───────────────────────────────────────────────────────────────
export const tenantsAPI = {
  list: () => api.get('/tenants/'),
  create: (data) => api.post('/tenants/', data),
  get: (id) => api.get(`/tenants/${id}/`),
  update: (id, data) => api.patch(`/tenants/${id}/`, data),
  delete: (id) => api.delete(`/tenants/${id}/`),
  current: () => api.get('/tenants/current/'),
}

// ─── Customers ─────────────────────────────────────────────────────────────
export const customersAPI = {
  list: (params) => api.get('/customers/', { params }),
  create: (data) => api.post('/customers/', data),
  get: (id) => api.get(`/customers/${id}/`),
  update: (id, data) => api.patch(`/customers/${id}/`, data),
  delete: (id) => api.delete(`/customers/${id}/`),
}

// ─── Plans ─────────────────────────────────────────────────────────────────
export const plansAPI = {
  list: () => api.get('/subscriptions/plans/'),
  create: (data) => api.post('/subscriptions/plans/', data),
  get: (id) => api.get(`/subscriptions/plans/${id}/`),
  update: (id, data) => api.patch(`/subscriptions/plans/${id}/`, data),
  delete: (id) => api.delete(`/subscriptions/plans/${id}/`),
}

// ─── Subscriptions ─────────────────────────────────────────────────────────
export const subscriptionsAPI = {
  list: (params) => api.get('/subscriptions/', { params }),
  create: (data) => api.post('/subscriptions/', data),
  get: (id) => api.get(`/subscriptions/${id}/`),
  update: (id, data) => api.patch(`/subscriptions/${id}/`, data),
  delete: (id) => api.delete(`/subscriptions/${id}/`),
}

// ─── Invoices ──────────────────────────────────────────────────────────────
export const invoicesAPI = {
  list: (params) => api.get('/billing/invoices/', { params }),
  get: (id) => api.get(`/billing/invoices/${id}/`),
  runMonthly: () => api.post('/billing/invoices/run-monthly/'),
}

// ─── Payments ──────────────────────────────────────────────────────────────
export const paymentsAPI = {
  list: (params) => api.get('/payments/', { params }),
  create: (data) => api.post('/payments/', data),
  get: (id) => api.get(`/payments/${id}/`),
}

// ─── Accounting ────────────────────────────────────────────────────────────
export const accountingAPI = {
  accounts: () => api.get('/accounting/accounts/'),
  journalEntries: (params) => api.get('/accounting/journal-entries/', { params }),
  recognizeRevenue: () => api.post('/accounting/journal-entries/recognize-revenue/'),
}

// ─── Reports ───────────────────────────────────────────────────────────────
export const reportsAPI = {
  incomeStatement: () => api.get('/reports/income-statement/'),
  balanceSheet: () => api.get('/reports/balance-sheet/'),
  dashboard: () => api.get('/reports/dashboard/'),
}
