import { Alert, Box, Button, CircularProgress, Typography } from '@mui/material';

export const LoadingState = ({ label = 'Loading...' }) => (
  <Box
    role="status"
    sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, py: 8 }}
  >
    <CircularProgress />
    <Typography color="text.secondary">{label}</Typography>
  </Box>
);

export const EmptyState = ({ title, message, actionLabel, onAction }) => (
  <Box sx={{ textAlign: 'center', py: 8 }}>
    <Typography variant="h6" gutterBottom>
      {title}
    </Typography>
    {message && (
      <Typography color="text.secondary" sx={{ mb: 2 }}>
        {message}
      </Typography>
    )}
    {actionLabel && (
      <Button variant="contained" onClick={onAction}>
        {actionLabel}
      </Button>
    )}
  </Box>
);

export const ErrorState = ({ message, onRetry }) => (
  <Alert
    severity="error"
    sx={{ my: 2 }}
    action={
      onRetry && (
        <Button color="inherit" size="small" onClick={onRetry}>
          Retry
        </Button>
      )
    }
  >
    {message}
  </Alert>
);