import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Chip,
  CircularProgress,
  LinearProgress,
  Typography,
} from '@mui/material';
import { formatDateTime, pluralSeats } from '../services/formatters';

const WorkshopCard = ({ workshop, canBook, isBooking, onBook }) => {
  const { _id, title, description, date, totalSeats, bookedSeats, seatsLeft, isBooked } =
    workshop;

  const isFull = seatsLeft <= 0;
  const fillPercent = totalSeats > 0 ? Math.min(100, (bookedSeats / totalSeats) * 100) : 0;
  const lowThreshold = Math.max(1, Math.ceil(totalSeats * 0.2));
  const seatColor = isFull ? 'error' : seatsLeft <= lowThreshold ? 'warning' : 'success';

  let action = null;
  if (canBook) {
    if (isBooked) {
      action = (
        <Button disabled variant="outlined" color="success">
          Booked
        </Button>
      );
    } else if (isFull) {
      action = (
        <Button disabled variant="outlined" color="error">
          Full
        </Button>
      );
    } else {
      action = (
        <Button
          variant="contained"
          disabled={isBooking}
          onClick={() => onBook(_id)}
          sx={{ minWidth: 96 }}
        >
          {isBooking ? <CircularProgress size={22} color="inherit" /> : 'Book'}
        </Button>
      );
    }
  }

  return (
    <Card variant="outlined" sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <CardContent sx={{ flexGrow: 1 }}>
        <Typography variant="h6" component="h2" gutterBottom>
          {title}
        </Typography>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          {formatDateTime(date)}
        </Typography>
        {description && (
          <Typography variant="body2" sx={{ mb: 2 }}>
            {description}
          </Typography>
        )}

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
          <Chip
            size="small"
            color={seatColor}
            label={isFull ? 'No seats left' : `${pluralSeats(seatsLeft)} left`}
          />
          <Typography variant="caption" color="text.secondary">
            {bookedSeats}/{totalSeats} booked
          </Typography>
        </Box>
        <LinearProgress
          variant="determinate"
          value={fillPercent}
          color={seatColor}
          sx={{ height: 8, borderRadius: 4 }}
          aria-label="Seats booked"
        />
      </CardContent>

      {action && <CardActions sx={{ px: 2, pb: 2 }}>{action}</CardActions>}
    </Card>
  );
};

export default WorkshopCard;