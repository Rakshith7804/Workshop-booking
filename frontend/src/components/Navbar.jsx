import { AppBar, Box, Button, Toolbar, Typography } from '@mui/material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import useAuth from '../hooks/useAuth';
import { logout } from '../features/auth/authSlice';

const Navbar = () => {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login', { replace: true });
  };

  return (
    <AppBar position="static">
      <Toolbar sx={{ gap: 1, flexWrap: 'wrap' }}>
        <Typography variant="h6" sx={{ flexGrow: 1, minWidth: 160 }}>
          Workshop Booking
        </Typography>

        {isAuthenticated && (
          <>
            <Button color="inherit" component={RouterLink} to="/workshops">
              Workshops
            </Button>

            {isAdmin ? (
              <Button color="inherit" component={RouterLink} to="/workshops/new">
                Create Workshop
              </Button>
            ) : (
              <Button color="inherit" component={RouterLink} to="/my-bookings">
                My Bookings
              </Button>
            )}

            <Box sx={{ display: { xs: 'none', sm: 'block' }, px: 1 }}>
              <Typography variant="body2">
                {user.name} ({user.role})
              </Typography>
            </Box>

            <Button color="inherit" variant="outlined" onClick={handleLogout}>
              Logout
            </Button>
          </>
        )}
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;