import api from './api';

// Auth API
export const authAPI = {
    login: async (email, password) => {
        const response = await api.post('/auth/login', { email, password });
        return response.data;
    },
};

// Dashboard API
export const dashboardAPI = {
    getStats: async () => {
        const response = await api.get('/admin/dashboard');
        return response.data;
    },
};

// Users API
export const usersAPI = {
    getAll: async (params) => {
        const response = await api.get('/admin/users', { params });
        return response.data;
    },
    getById: async (id) => {
        const response = await api.get(`/admin/users/${id}`);
        return response.data;
    },
    update: async (id, data) => {
        const response = await api.patch(`/admin/users/${id}`, data);
        return response.data;
    },
    delete: async (id) => {
        const response = await api.delete(`/admin/users/${id}`);
        return response.data;
    },
};

// Reports API
export const reportsAPI = {
    getAll: async (params) => {
        const response = await api.get('/reports', { params });
        return response.data;
    },
    getById: async (id) => {
        const response = await api.get(`/reports/${id}`);
        return response.data;
    },
    updateStatus: async (id, data) => {
        const response = await api.patch(`/reports/${id}/status`, data);
        return response.data;
    },
    delete: async (id) => {
        const response = await api.delete(`/reports/${id}`);
        return response.data;
    },
};

// Posts API
export const postsAPI = {
    getAll: async (params) => {
        const response = await api.get('/admin/posts', { params });
        return response.data;
    },
    delete: async (id, reason) => {
        const response = await api.delete(`/admin/posts/${id}`, {
            data: { reason },
        });
        return response.data;
    },
};
