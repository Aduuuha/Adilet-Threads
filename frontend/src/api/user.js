import apiClient from './client';

export const usersAPI = {
  // Получить список пользователей (только для админов)
  async getUsers(params = {}) {
    const response = await apiClient.get('/users', { params });
    return response.data;
  },

  // Получить пользователя по ID
  async getUserById(id) {
    const response = await apiClient.get(`/users/${id}`);
    return response.data;
  },

  // Обновить пользователя (только для админов)
  async updateUser(id, userData) {
    const response = await apiClient.put(`/users/${id}`, userData);
    return response.data;
  },

  // Заблокировать пользователя (только для админов)
  async blockUser(id) {
    const response = await apiClient.post(`/users/${id}/block`);
    return response.data;
  },

  // Разблокировать пользователя (только для админов)
  async unblockUser(id) {
    const response = await apiClient.post(`/users/${id}/unblock`);
    return response.data;
  },

  // Удалить пользователя (только для админов)
  async deleteUser(id) {
    const response = await apiClient.delete(`/users/${id}`);
    return response.data;
  },

  // Получить статистику пользователей (только для админов)
  async getUserStats() {
    const response = await apiClient.get('/users/stats');
    return response.data;
  },
};