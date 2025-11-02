import apiClient from "./client";

export const authAPI = {
  // Логин пользователя
  async login(email, password) {
    const response = await apiClient.post("/auth/login", {
      email,
      password,
    });
    return response.data;
  },

  // Регистрация пользователя
  async register(userData) {
    const response = await apiClient.post("/auth/register", userData);
    return response.data;
  },

  // Получить профиль пользователя
  async getProfile() {
    const response = await apiClient.get("/auth/profile");
    return response.data;
  },

  // Выход из системы
  async logout() {
    const response = await apiClient.post("/auth/logout");
    return response.data;
  },

  // Смена пароля
  async changePassword(currentPassword, newPassword) {
    const response = await apiClient.post("/auth/change-password", {
      currentPassword,
      newPassword,
    });
    return response.data;
  },

  // Обновить API ключ
  async regenerateApiKey() {
    const response = await apiClient.post("/auth/regenerate-api-key");
    return response.data;
  },
};
