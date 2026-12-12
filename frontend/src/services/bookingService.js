import api from './axiosInstance';

export const fetchMyBookingsRequest = async (signal) => {
  const { data } = await api.get('/bookings/me', { signal });
  return data; // array of bookings with populated workshop
};

export const cancelBookingRequest = async (bookingId) => {
  const { data } = await api.post(`/bookings/${bookingId}/cancel`);
  return data; // { booking, seatsLeft }
};