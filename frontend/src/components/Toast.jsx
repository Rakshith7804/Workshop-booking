import { Alert, Snackbar } from '@mui/material';

// toast = { message, severity } or null
const Toast = ({ toast, onClose }) => (
  <Snackbar
    open={Boolean(toast)}
    autoHideDuration={4500}
    onClose={(event, reason) => {
      if (reason === 'clickaway') return;
      onClose();
    }}
    anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
  >
    <Alert
      onClose={onClose}
      severity={toast?.severity || 'info'}
      variant="filled"
      sx={{ width: '100%' }}
    >
      {toast?.message}
    </Alert>
  </Snackbar>
);

export default Toast;