import { Box, Typography, Button } from '@mui/material'

export default function PageHeader({ title, subtitle, action, actionLabel, actionIcon }) {
  return (
    <Box display="flex" alignItems="flex-start" justifyContent="space-between" mb={3}>
      <Box>
        <Typography variant="h5" fontWeight={700}>{title}</Typography>
        {subtitle && <Typography variant="body2" color="text.secondary" mt={0.5}>{subtitle}</Typography>}
      </Box>
      {action && (
        <Button variant="contained" startIcon={actionIcon} onClick={action} disableElevation>
          {actionLabel}
        </Button>
      )}
    </Box>
  )
}
