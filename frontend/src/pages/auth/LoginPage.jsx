import { useState } from 'react'
import { Box, Paper, TextField, Button, Typography, Alert, CircularProgress, InputAdornment } from '@mui/material'
import { Email, Lock } from '@mui/icons-material'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await login(form.email, form.password)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.detail || 'Invalid credentials. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box minHeight="100vh" display="flex" alignItems="center" justifyContent="center"
      sx={{ background: 'linear-gradient(135deg, #3949AB 0%, #5C6BC0 50%, #26C6DA 100%)' }}>
      <Paper elevation={12} sx={{ p: 5, width: '100%', maxWidth: 420, borderRadius: 3 }}>
        <Box mb={4} textAlign="center">
          <Typography variant="h4" fontWeight={800} color="primary">SubsFlow</Typography>
          <Typography color="text.secondary" mt={0.5}>Sign in to your account</Typography>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth label="Email" type="email" margin="normal" required
            value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
            InputProps={{ startAdornment: <InputAdornment position="start"><Email color="action" /></InputAdornment> }}
          />
          <TextField
            fullWidth label="Password" type="password" margin="normal" required
            value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
            InputProps={{ startAdornment: <InputAdornment position="start"><Lock color="action" /></InputAdornment> }}
          />
          <Button fullWidth variant="contained" type="submit" size="large"
            disabled={loading} sx={{ mt: 3, py: 1.5, fontSize: '1rem', fontWeight: 700 }} disableElevation>
            {loading ? <CircularProgress size={24} color="inherit" /> : 'Sign In'}
          </Button>
        </form>

        <Box mt={3} p={2} bgcolor="#F4F6F8" borderRadius={2}>
          <Typography variant="caption" color="text.secondary" display="block" fontWeight={600} mb={0.5}>
            Demo credentials:
          </Typography>
          <Typography variant="caption" color="text.secondary" display="block">
            Superuser: admin@example.com / admin123
          </Typography>
        </Box>
      </Paper>
    </Box>
  )
}
