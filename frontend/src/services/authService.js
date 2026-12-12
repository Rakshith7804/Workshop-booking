import api from './axiosInstance';

export const loginRequest = async (credentials) => {
  const { data } = await api.post('/auth/login', credentials);
  return data; // { token, user }
};