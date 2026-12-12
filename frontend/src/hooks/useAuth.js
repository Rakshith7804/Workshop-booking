import { useSelector } from 'react-redux';
import { selectUser, selectIsAuthenticated, selectIsAdmin } from '../features/auth/authSlice';

const useAuth = () => {
  const user = useSelector(selectUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isAdmin = useSelector(selectIsAdmin);

  return { user, isAuthenticated, isAdmin };
};

export default useAuth;