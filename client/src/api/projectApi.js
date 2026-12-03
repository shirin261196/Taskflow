import axiosInstance from './axiosInstance';

export const projectApi = {
  getAll: async (params = {}) => {
    const { data } = await axiosInstance.get('/projects', { params });
    return data.data.projects;
  },
  getById: async (id) => {
    const { data } = await axiosInstance.get(`/projects/${id}`);
    return data.data.project;
  },
  create: async (payload) => {
    const { data } = await axiosInstance.post('/projects', payload);
    return data.data.project;
  },
  update: async (id, payload) => {
    const { data } = await axiosInstance.put(`/projects/${id}`, payload);
    return data.data.project;
  },
  remove: async (id) => {
    await axiosInstance.delete(`/projects/${id}`);
  },
};
