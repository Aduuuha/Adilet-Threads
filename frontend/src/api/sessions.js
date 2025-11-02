import apiClient from './client';

export const sessionsAPI = {
  // Получить список сессий пользователя
  async getUserSessions() {
    const response = await apiClient.get('/auth/sessions');
    return response.data;
  },

  // Завершить конкретную сессию
  async terminateSession(sessionId) {
    const response = await apiClient.delete(`/auth/sessions/${sessionId}`);
    return response.data;
  },

  // Завершить все сессии кроме текущей
  async terminateAllSessions() {
    const response = await apiClient.delete('/auth/sessions');
    return response.data;
  },
};