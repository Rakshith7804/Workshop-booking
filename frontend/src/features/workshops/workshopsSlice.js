import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  bookWorkshopRequest,
  createWorkshopRequest,
  fetchWorkshopsRequest,
} from '../../services/workshopService';
import getErrorMessage from '../../services/getErrorMessage';
import { logout } from '../auth/authSlice';

const initialState = {
  items: [],
  page: 1,
  limit: 6,
  total: 0,
  totalPages: 0,
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
  bookingIds: [], // workshop ids with a booking request in progress
  createStatus: 'idle',
  createError: null,
};

export const fetchWorkshops = createAsyncThunk(
  'workshops/fetch',
  async ({ page, limit }, { rejectWithValue, signal }) => {
    try {
      return await fetchWorkshopsRequest({ page, limit }, signal);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const bookWorkshop = createAsyncThunk(
  'workshops/book',
  async (workshopId, { rejectWithValue }) => {
    try {
      return await bookWorkshopRequest(workshopId);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
  {
    // A second click on the same workshop is ignored while the first is running.
    condition: (workshopId, { getState }) =>
      !getState().workshops.bookingIds.includes(workshopId),
  }
);

export const createWorkshop = createAsyncThunk(
  'workshops/create',
  async (workshop, { rejectWithValue }) => {
    try {
      return await createWorkshopRequest(workshop);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

const workshopsSlice = createSlice({
  name: 'workshops',
  initialState,
  reducers: {
    clearCreateState(state) {
      state.createStatus = 'idle';
      state.createError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // ---- list ----
      .addCase(fetchWorkshops.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchWorkshops.fulfilled, (state, action) => {
        const { items, page, limit, total, totalPages } = action.payload;
        state.status = 'succeeded';
        state.items = items;
        state.page = page;
        state.limit = limit;
        state.total = total;
        state.totalPages = totalPages;
      })
      .addCase(fetchWorkshops.rejected, (state, action) => {
        if (action.meta.aborted) return; // superseded by a newer request
        state.status = 'failed';
        state.error = action.payload || 'Could not load workshops';
      })

      // ---- book ----
      .addCase(bookWorkshop.pending, (state, action) => {
        state.bookingIds.push(action.meta.arg);
      })
      .addCase(bookWorkshop.fulfilled, (state, action) => {
        const workshopId = action.meta.arg;
        state.bookingIds = state.bookingIds.filter((id) => id !== workshopId);

        const workshop = state.items.find((w) => w._id === workshopId);
        if (workshop) {
          const { seatsLeft } = action.payload;
          workshop.isBooked = true;
          workshop.seatsLeft = seatsLeft;
          workshop.bookedSeats = workshop.totalSeats - seatsLeft;
        }
      })
      .addCase(bookWorkshop.rejected, (state, action) => {
        state.bookingIds = state.bookingIds.filter((id) => id !== action.meta.arg);
      })

      // ---- create ----
      .addCase(createWorkshop.pending, (state) => {
        state.createStatus = 'loading';
        state.createError = null;
      })
      .addCase(createWorkshop.fulfilled, (state) => {
        state.createStatus = 'succeeded';
      })
      .addCase(createWorkshop.rejected, (state, action) => {
        state.createStatus = 'failed';
        state.createError = action.payload || 'Could not create workshop';
      })

      // ---- logged out: forget everything ----
      .addCase(logout, () => initialState);
  },
});

export const { clearCreateState } = workshopsSlice.actions;

export const selectWorkshopsState = (state) => state.workshops;

export default workshopsSlice.reducer;