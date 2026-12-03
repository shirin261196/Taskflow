import axiosInstance from './axiosInstance';

export const taskApi = {
  getAll: async (params = {}) => {
    const { data } = await axiosInstance.get('/tasks', { params });
    return data.data.tasks;
  },
  getById: async (id) => {
    const { data } = await axiosInstance.get(`/tasks/${id}`);
    return data.data.task;
  },
  create: async (payload) => {
    const { data } = await axiosInstance.post('/tasks', payload);
    return data.data.task;
  },
  update: async (id, payload) => {
    const { data } = await axiosInstance.put(`/tasks/${id}`, payload);
    return data.data.task;
  },
  updateStatus: async (id, status) => {
    const { data } = await axiosInstance.patch(`/tasks/${id}/status`, { status });
    return data.data.task;
  },
  remove: async (id) => {
    await axiosInstance.delete(`/tasks/${id}`);
  },
};
