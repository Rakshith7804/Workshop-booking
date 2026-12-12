import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import workshopsReducer from '../features/workshops/workshopsSlice';
import bookingsReducer from '../features/bookings/bookingsSlice';
import { saveAuth, clearAuth } from '../services/authStorage';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    workshops: workshopsReducer,
    bookings: bookingsReducer,
  },
});

// Persist login across refreshes. Only writes when the token actually changes.
let previousToken = store.getState().auth.token;

store.subscribe(() => {
  const { user, token } = store.getState().auth;
  if (token === previousToken) return;
  previousToken = token;

  if (user && token) {
    saveAuth({ user, token });
  } else {
    clearAuth();
  }
});