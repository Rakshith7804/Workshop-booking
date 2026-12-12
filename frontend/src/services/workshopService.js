import api from './axiosInstance';

export const fetchWorkshopsRequest = async ({ page, limit }, signal) => {
  const { data } = await api.get('/workshops', { params: { page, limit }, signal });
  return data; // { items, page, limit, total, totalPages }
};

export const createWorkshopRequest = async (workshop) => {
  const { data } = await api.post('/workshops', workshop);
  return data;
};

export const bookWorkshopRequest = async (workshopId) => {
  const { data } = await api.post(`/workshops/${workshopId}/book`);
  return data; // { booking, seatsLeft }
};