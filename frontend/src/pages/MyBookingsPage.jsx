import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Box, Typography } from '@mui/material';
import {
  cancelBooking,
  fetchMyBookings,
  selectBookingsState,
} from '../features/bookings/bookingsSlice';
import BookingCard from '../components/BookingCard';
import Toast from '../components/Toast';
import { EmptyState, ErrorState, LoadingState } from '../components/StateViews';
import { pluralSeats } from '../services/formatters';

const MyBookingsPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, status, error, cancellingIds } = useSelector(selectBookingsState);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const request = dispatch(fetchMyBookings());
    return () => request.abort();
  }, [dispatch]);

  const reload = () => dispatch(fetchMyBookings());

  const handleCancel = async (bookingId) => {
    const booking = items.find((b) => b._id === bookingId);
    const result = await dispatch(cancelBooking(bookingId));

    if (result.meta.condition) return; // ignored duplicate click

    if (cancelBooking.fulfilled.match(result)) {
      const title = booking?.workshop?.title ?? 'the workshop';
      setToast({
        severity: 'success',
        message: `Booking cancelled. ${pluralSeats(result.payload.seatsLeft)} now available for "${title}".`,
      });
    } else {
      setToast({ severity: 'error', message: result.payload || 'Could not cancel booking' });
      reload();
    }
  };

  const showLoading = (status === 'idle' || status === 'loading') && items.length === 0;
  const showEmpty = status === 'succeeded' && items.length === 0;

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        My bookings
      </Typography>

      {status === 'failed' && <ErrorState message={error} onRetry={reload} />}

      {showLoading && <LoadingState label="Loading your bookings..." />}

      {showEmpty && (
        <EmptyState
          title="You have no bookings yet"
          message="Browse upcoming workshops and book your first seat."
          actionLabel="Browse workshops"
          onAction={() => navigate('/workshops')}
        />
      )}

      {items.length > 0 && (
        <Box
          sx={{
            display: 'grid',
            gap: 3,
            gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' },
          }}
        >
          {items.map((booking) => (
            <BookingCard
              key={booking._id}
              booking={booking}
              isCancelling={cancellingIds.includes(booking._id)}
              onCancel={handleCancel}
            />
          ))}
        </Box>
      )}

      <Toast toast={toast} onClose={() => setToast(null)} />
    </Box>
  );
};

export default MyBookingsPage;