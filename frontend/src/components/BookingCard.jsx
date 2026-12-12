import {
  Alert,
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Chip,
  CircularProgress,
  Typography,
} from '@mui/material';
import { formatDateTime, pluralSeats } from '../services/formatters';

const BookingCard = ({ booking, isCancelling, onCancel }) => {
  const { _id, workshop, status, createdAt, freedSeatsLeft } = booking;
  const isCancelled = status === 'cancelled';

  return (
    <Card variant="outlined" sx={{ opacity: isCancelled ? 0.85 : 1 }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, mb: 1 }}>
          <Typography variant="h6" component="h2">
            {workshop?.title ?? 'Workshop unavailable'}
          </Typography>
          <Chip
            size="small"
            label={isCancelled ? 'Cancelled' : 'Booked'}
            color={isCancelled ? 'default' : 'success'}
          />
        </Box>

        {workshop && (
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Workshop date: {formatDateTime(workshop.date)}
          </Typography>
        )}
        {workshop?.description && (
          <Typography variant="body2" sx={{ mb: 1 }}>
            {workshop.description}
          </Typography>
        )}
        <Typography variant="caption" color="text.secondary">
          Booked on {formatDateTime(createdAt)}
        </Typography>

        {isCancelled && freedSeatsLeft !== undefined && (
          <Alert severity="info" sx={{ mt: 2 }}>
            Seat released. {pluralSeats(freedSeatsLeft)} now available.
          </Alert>
        )}
      </CardContent>

      {!isCancelled && (
        <CardActions sx={{ px: 2, pb: 2 }}>
          <Button
            variant="outlined"
            color="error"
            disabled={isCancelling}
            onClick={() => onCancel(_id)}
            sx={{ minWidth: 96 }}
          >
            {isCancelling ? <CircularProgress size={22} color="inherit" /> : 'Cancel booking'}
          </Button>
        </CardActions>
      )}
    </Card>
  );
};

export default BookingCard;