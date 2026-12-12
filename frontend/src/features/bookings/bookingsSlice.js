import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  cancelBookingRequest,
  fetchMyBookingsRequest,
} from '../../services/bookingService';
import getErrorMessage from '../../services/getErrorMessage';
import { logout } from '../auth/authSlice';

const initialState = {
  items: [],
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
  cancellingIds: [], // booking ids with a cancel request in progress
};

export const fetchMyBookings = createAsyncThunk(
  'bookings/fetchMine',
  async (_, { rejectWithValue, signal }) => {
    try {
      return await fetchMyBookingsRequest(signal);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const cancelBooking = createAsyncThunk(
  'bookings/cancel',
  async (bookingId, { rejectWithValue }) => {
    try {
      return await cancelBookingRequest(bookingId);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
  {
    condition: (bookingId, { getState }) =>
      !getState().bookings.cancellingIds.includes(bookingId),
  }
);

const bookingsSlice = createSlice({
  name: 'bookings',
  initialState,
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyBookings.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchMyBookings.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchMyBookings.rejected, (state, action) => {
        if (action.meta.aborted) return;
        state.status = 'failed';
        state.error = action.payload || 'Could not load your bookings';
      })

      .addCase(cancelBooking.pending, (state, action) => {
        state.cancellingIds.push(action.meta.arg);
      })
      .addCase(cancelBooking.fulfilled, (state, action) => {
        const bookingId = action.meta.arg;
        state.cancellingIds = state.cancellingIds.filter((id) => id !== bookingId);

        const booking = state.items.find((b) => b._id === bookingId);
        if (booking) {
          const { seatsLeft } = action.payload;
          booking.status = 'cancelled';
          booking.freedSeatsLeft = seatsLeft; // shown on the card
          if (booking.workshop) {
            booking.workshop.bookedSeats = booking.workshop.totalSeats - seatsLeft;
          }
        }
      })
      .addCase(cancelBooking.rejected, (state, action) => {
        state.cancellingIds = state.cancellingIds.filter((id) => id !== action.meta.arg);
      })

      .addCase(logout, () => initialState);
  },
});

export const selectBookingsState = (state) => state.bookings;

export default bookingsSlice.reducer;