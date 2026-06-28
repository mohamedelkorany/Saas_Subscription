import api from './axios'

export const authAPI = {
  login: (email, password) => api.post('/auth/login/', { email, password }),
  me: () => api.get('/auth/users/me/'),
}

export const tenantsAPI = {
  list: () => api.get('/tenants/'),
  create: (data) => api.post('/tenants/', data),
  current: () => api.get('/tenants/current/'),
  delete: (id) => api.delete(`/tenants/${id}/`),
}

export const customersAPI = {
  list: (params) => api.get('/customers/', { params }),
  get: (id) => api.get(`/customers/${id}/`),
  create: (data) => api.post('/customers/', data),
  update: (id, data) => api.put(`/customers/${id}/`, data),
  delete: (id) => api.delete(`/customers/${id}/`),
}

export const plansAPI = {
  list: () => api.get('/subscriptions/plans/'),
  get: (id) => api.get(`/subscriptions/plans/${id}/`),
  create: (data) => api.post('/subscriptions/plans/', data),
  update: (id, data) => api.put(`/subscriptions/plans/${id}/`, data),
  delete: (id) => api.delete(`/subscriptions/plans/${id}/`),
}

export const subscriptionsAPI = {
  list: (params) => api.get('/subscriptions/', { params }),
  get: (id) => api.get(`/subscriptions/${id}/`),
  create: (data) => api.post('/subscriptions/', data),
  update: (id, data) => api.put(`/subscriptions/${id}/`, data),
  delete: (id) => api.delete(`/subscriptions/${id}/`),
}

export const invoicesAPI = {
  list: (params) => api.get('/billing/invoices/', { params }),
  get: (id) => api.get(`/billing/invoices/${id}/`),
  runMonthly: () => api.post('/billing/invoices/run-monthly/'),
}

export const paymentsAPI = {
  list: (params) => api.get('/payments/', { params }),
  create: (data) => api.post('/payments/', data),
}

export const accountingAPI = {
  accounts: () => api.get('/accounting/accounts/'),
  journalEntries: (params) => api.get('/accounting/journal-entries/', { params }),
  recognizeRevenue: () => api.post('/accounting/journal-entries/recognize-revenue/'),
}

export const reportsAPI = {
  incomeStatement: () => api.get('/reports/income-statement/'),
  balanceSheet: () => api.get('/reports/balance-sheet/'),
  dashboard: () => api.get('/reports/dashboard/'),
}
