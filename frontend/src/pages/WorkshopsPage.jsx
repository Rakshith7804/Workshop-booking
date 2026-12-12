import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Box, LinearProgress, Pagination, Typography } from '@mui/material';
import {
  bookWorkshop,
  fetchWorkshops,
  selectWorkshopsState,
} from '../features/workshops/workshopsSlice';
import useAuth from '../hooks/useAuth';
import WorkshopCard from '../components/WorkshopCard';
import Toast from '../components/Toast';
import { EmptyState, ErrorState, LoadingState } from '../components/StateViews';

const LIMIT = 6;

const WorkshopsPage = () => {
  const dispatch = useDispatch();
  const { isAdmin } = useAuth();
  const { items, total, totalPages, status, error, bookingIds } =
    useSelector(selectWorkshopsState);

  const [requestedPage, setRequestedPage] = useState(1);

// If the requested page no longer exists (fewer workshops now), use the last real page.
// This is calculated during render, so no effect or extra state is needed.
const page = Math.max(1, Math.min(requestedPage, totalPages || 1));
  const [toast, setToast] = useState(null);

  // Load the current page. The cleanup cancels a request that is no longer needed.
  useEffect(() => {
    const request = dispatch(fetchWorkshops({ page, limit: LIMIT }));
    return () => request.abort();
  }, [dispatch, page]);
  

  const reload = () => dispatch(fetchWorkshops({ page, limit: LIMIT }));

  const handleBook = async (workshopId) => {
    const result = await dispatch(bookWorkshop(workshopId));

    if (result.meta.condition) return; // ignored duplicate click

    if (bookWorkshop.fulfilled.match(result)) {
      setToast({ severity: 'success', message: 'Seat booked successfully!' });
    } else {
      setToast({ severity: 'error', message: result.payload || 'Booking failed' });
      reload(); // show the true state (maybe it just became full)
    }
  };

  const showLoading = (status === 'idle' || status === 'loading') && items.length === 0;
  const showEmpty = status === 'succeeded' && total === 0;

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Upcoming workshops
      </Typography>

      {status === 'failed' && <ErrorState message={error} onRetry={reload} />}

      {showLoading && <LoadingState label="Loading workshops..." />}

      {showEmpty && (
        <EmptyState
          title="No upcoming workshops"
          message={
            isAdmin
              ? 'Create the first workshop to get started.'
              : 'Check back soon for new workshops.'
          }
        />
      )}

      {items.length > 0 && (
        <>
          {status === 'loading' && <LinearProgress sx={{ mb: 2 }} />}

          <Box
            sx={{
              display: 'grid',
              gap: 3,
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(2, 1fr)',
                md: 'repeat(3, 1fr)',
              },
            }}
          >
            {items.map((workshop) => (
              <WorkshopCard
                key={workshop._id}
                workshop={workshop}
                canBook={!isAdmin}
                isBooking={bookingIds.includes(workshop._id)}
                onBook={handleBook}
              />
            ))}
          </Box>

          {totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
              <Pagination
                count={totalPages}
                page={page}
                onChange={(event, value) => setRequestedPage(value)}
                disabled={status === 'loading'}
                color="primary"
              />
            </Box>
          )}
        </>
      )}

      <Toast toast={toast} onClose={() => setToast(null)} />
    </Box>
  );
};

export default WorkshopsPage;