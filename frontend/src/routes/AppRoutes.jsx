import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import LoginPage from '../pages/LoginPage';
import WorkshopsPage from '../pages/WorkshopsPage';
import MyBookingsPage from '../pages/MyBookingsPage';
import CreateWorkshopPage from '../pages/CreateWorkshopPage';

const AppRoutes = () => (
  <Routes>
    <Route path="/login" element={<LoginPage />} />

    {/* Any logged-in user */}
    <Route element={<ProtectedRoute />}>
      <Route path="/workshops" element={<WorkshopsPage />} />
    </Route>

    {/* Users only (the API returns 403 for admins on bookings) */}
    <Route element={<ProtectedRoute roles={['user']} />}>
      <Route path="/my-bookings" element={<MyBookingsPage />} />
    </Route>

    {/* Admin only */}
    <Route element={<ProtectedRoute roles={['admin']} />}>
      <Route path="/workshops/new" element={<CreateWorkshopPage />} />
    </Route>

    <Route path="/" element={<Navigate to="/workshops" replace />} />
    <Route path="*" element={<Navigate to="/workshops" replace />} />
  </Routes>
);

export default AppRoutes;