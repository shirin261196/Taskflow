import axiosInstance from './axiosInstance';

export const dashboardApi = {
  getStats: async () => {
    const { data } = await axiosInstance.get('/dashboard/stats');
    return data.data;
  },
};
