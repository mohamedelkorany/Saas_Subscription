import { useState } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import {
  Box, Drawer, AppBar, Toolbar, List, ListItem, ListItemButton,
  ListItemIcon, ListItemText, Typography, IconButton, Divider,
  Avatar, Chip, Collapse,
} from '@mui/material'
import {
  Dashboard, People, Inventory, Subscriptions, Receipt,
  Payment, Assessment, AccountBalance, Business, Logout,
  ExpandLess, ExpandMore, BarChart, Menu as MenuIcon,
} from '@mui/icons-material'
import { useAuth } from '../context/AuthContext'

const DRAWER_WIDTH = 260

const navItems = [
  { label: 'Dashboard', icon: <Dashboard />, path: '/' },
  { label: 'Tenants', icon: <Business />, path: '/tenants', superOnly: true },
  { label: 'Customers', icon: <People />, path: '/customers' },
  { label: 'Plans', icon: <Inventory />, path: '/plans' },
  { label: 'Subscriptions', icon: <Subscriptions />, path: '/subscriptions' },
  { label: 'Invoices', icon: <Receipt />, path: '/invoices' },
  { label: 'Payments', icon: <Payment />, path: '/payments' },
  {
    label: 'Reports', icon: <Assessment />, path: null,
    children: [
      { label: 'Income Statement', icon: <BarChart />, path: '/reports/income-statement' },
      { label: 'Balance Sheet', icon: <AccountBalance />, path: '/reports/balance-sheet' },
    ]
  },
]

export default function Layout() {
  const { user, tenant, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [reportsOpen, setReportsOpen] = useState(true)

  const handleNav = (path) => { navigate(path); setMobileOpen(false) }

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ p: 2.5, background: 'linear-gradient(135deg, #5C6BC0, #3949AB)' }}>
        <Typography variant="h6" fontWeight={700} color="white">SubsFlow</Typography>
        <Typography variant="caption" color="rgba(255,255,255,0.7)">Subscription Platform</Typography>
        {tenant && (
          <Chip
            label={tenant.name}
            size="small"
            sx={{ mt: 1, bgcolor: 'rgba(255,255,255,0.2)', color: 'white', fontSize: '0.7rem' }}
          />
        )}
      </Box>
      <List sx={{ flex: 1, pt: 1 }}>
        {navItems.map((item) => {
          if (item.superOnly && !user?.is_superuser) return null
          if (item.children) {
            return (
              <Box key={item.label}>
                <ListItem disablePadding>
                  <ListItemButton onClick={() => setReportsOpen(!reportsOpen)} sx={{ borderRadius: 2, mx: 1 }}>
                    <ListItemIcon sx={{ minWidth: 36, color: 'text.secondary' }}>{item.icon}</ListItemIcon>
                    <ListItemText primary={item.label} />
                    {reportsOpen ? <ExpandLess /> : <ExpandMore />}
                  </ListItemButton>
                </ListItem>
                <Collapse in={reportsOpen}>
                  {item.children.map((child) => (
                    <ListItem key={child.path} disablePadding>
                      <ListItemButton
                        selected={location.pathname === child.path}
                        onClick={() => handleNav(child.path)}
                        sx={{
                          borderRadius: 2, mx: 1, pl: 4,
                          '&.Mui-selected': { bgcolor: 'primary.light', color: 'primary.contrastText' }
                        }}
                      >
                        <ListItemIcon sx={{ minWidth: 32, color: 'inherit' }}>{child.icon}</ListItemIcon>
                        <ListItemText primary={child.label} primaryTypographyProps={{ fontSize: '0.85rem' }} />
                      </ListItemButton>
                    </ListItem>
                  ))}
                </Collapse>
              </Box>
            )
          }
          return (
            <ListItem key={item.path} disablePadding>
              <ListItemButton
                selected={location.pathname === item.path}
                onClick={() => handleNav(item.path)}
                sx={{
                  borderRadius: 2, mx: 1, mb: 0.5,
                  '&.Mui-selected': { bgcolor: 'primary.main', color: 'white',
                    '& .MuiListItemIcon-root': { color: 'white' } }
                }}
              >
                <ListItemIcon sx={{ minWidth: 36, color: 'text.secondary' }}>{item.icon}</ListItemIcon>
                <ListItemText primary={item.label} />
              </ListItemButton>
            </ListItem>
          )
        })}
      </List>
      <Divider />
      <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Avatar sx={{ bgcolor: 'primary.main', width: 36, height: 36, fontSize: '0.875rem' }}>
          {user?.full_name?.[0] || user?.email?.[0] || 'U'}
        </Avatar>
        <Box flex={1} minWidth={0}>
          <Typography variant="body2" fontWeight={600} noWrap>{user?.full_name || user?.email}</Typography>
          <Typography variant="caption" color="text.secondary">{user?.is_tenant_admin ? 'Admin' : 'Member'}</Typography>
        </Box>
        <IconButton size="small" onClick={logout} title="Logout"><Logout fontSize="small" /></IconButton>
      </Box>
    </Box>
  )

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar position="fixed" elevation={0} sx={{ width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
        ml: { md: `${DRAWER_WIDTH}px` }, bgcolor: 'white', borderBottom: '1px solid #E0E0E0' }}>
        <Toolbar>
          <IconButton sx={{ mr: 2, display: { md: 'none' } }} onClick={() => setMobileOpen(true)}>
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" color="text.primary" fontWeight={600} flex={1}>
            {navItems.find(n => n.path === location.pathname)?.label ||
              navItems.flatMap(n => n.children || []).find(n => n.path === location.pathname)?.label ||
              'SubsFlow'}
          </Typography>
        </Toolbar>
      </AppBar>
      <Box component="nav" sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}>
        <Drawer variant="temporary" open={mobileOpen} onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{ display: { xs: 'block', md: 'none' }, '& .MuiDrawer-paper': { width: DRAWER_WIDTH } }}>
          {drawerContent}
        </Drawer>
        <Drawer variant="permanent" sx={{ display: { xs: 'none', md: 'block' },
          '& .MuiDrawer-paper': { width: DRAWER_WIDTH, borderRight: '1px solid #E0E0E0' } }} open>
          {drawerContent}
        </Drawer>
      </Box>
      <Box component="main" sx={{ flex: 1, width: { md: `calc(100% - ${DRAWER_WIDTH}px)` }, minHeight: '100vh',
        bgcolor: 'background.default' }}>
        <Toolbar />
        <Box sx={{ p: 3 }}><Outlet /></Box>
      </Box>
    </Box>
  )
}
