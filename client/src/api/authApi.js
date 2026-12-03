import axiosInstance from './axiosInstance';

export const authApi = {
  register: async (payload) => {
    const { data } = await axiosInstance.post('/auth/register', payload);
    return data.data;
  },
  login: async (payload) => {
    const { data } = await axiosInstance.post('/auth/login', payload);
    return data.data;
  },
  getMe: async () => {
    const { data } = await axiosInstance.get('/auth/me');
    return data.data;
  },
  updateProfile: async (payload) => {
    const { data } = await axiosInstance.put('/auth/profile', payload);
    return data.data;
  },
};
