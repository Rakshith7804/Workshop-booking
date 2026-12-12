import { useEffect } from 'react';
import { useFormik } from 'formik';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import {
  clearAuthError,
  login,
  selectAuthError,
  selectAuthStatus,
} from '../features/auth/authSlice';
import { loginSchema } from '../validation/authSchema';
import useAuth from '../hooks/useAuth';

const LoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const status = useSelector(selectAuthStatus);
  const error = useSelector(selectAuthError);

  const redirectTo = location.state?.from?.pathname || '/workshops';

  // Don't show a stale error from an earlier visit.
  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  const formik = useFormik({
    initialValues: { email: '', password: '' },
    validationSchema: loginSchema,
    onSubmit: async (values) => {
      const result = await dispatch(login(values));
      if (login.fulfilled.match(result)) {
        navigate(redirectTo, { replace: true });
      }
    },
  });

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const isLoading = status === 'loading';

  return (
    <Paper elevation={3} sx={{ p: { xs: 3, sm: 4 }, maxWidth: 420, mx: 'auto', mt: 6 }}>
      <Typography variant="h5" component="h1" gutterBottom>
        Sign in
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Log in to browse and book workshops.
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Box component="form" onSubmit={formik.handleSubmit} noValidate>
        <TextField
          fullWidth
          margin="normal"
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          {...formik.getFieldProps('email')}
          error={formik.touched.email && Boolean(formik.errors.email)}
          helperText={formik.touched.email && formik.errors.email}
        />
        <TextField
          fullWidth
          margin="normal"
          id="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          {...formik.getFieldProps('password')}
          error={formik.touched.password && Boolean(formik.errors.password)}
          helperText={formik.touched.password && formik.errors.password}
        />

        <Button
          type="submit"
          fullWidth
          variant="contained"
          size="large"
          disabled={formik.isSubmitting || isLoading}
          sx={{ mt: 2 }}
        >
          {isLoading ? <CircularProgress size={24} color="inherit" /> : 'Sign in'}
        </Button>
      </Box>
    </Paper>
  );
};

export default LoginPage;