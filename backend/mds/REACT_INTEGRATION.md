# React Integration Guide

Руководство по интеграции React приложения с Adlet Sessions API.

## 🚀 Быстрый старт

### 1. Установка зависимостей

```bash
npm install axios
# или
yarn add axios
```

### 2. Базовая настройка API клиента

```javascript
// src/api/client.js
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:1488/api/v1';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  withCredentials: true, // ОБЯЗАТЕЛЬНО для работы с сессионными cookies
});

// Интерсептор для обработки ошибок
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Перенаправление на страницу логина при неавторизованном доступе
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default apiClient;
```

> **⚠️ Важно:** Этот проект использует **сессионную аутентификацию через cookies** для веб-приложений. API ключи предназначены ТОЛЬКО для server-to-server интеграций и НЕ должны использоваться в браузере из соображений безопасности.

## 🔐 Аутентификация

### Вход в систему

```javascript
// src/api/auth.js
import apiClient from './client';

export const authAPI = {
  // Логин пользователя
  async login(email, password) {
    const response = await apiClient.post('/auth/login', {
      email,
      password,
    });
    return response.data;
  },

  // Регистрация пользователя
  async register(userData) {
    const response = await apiClient.post('/auth/register', userData);
    return response.data;
  },

  // Получить профиль пользователя
  async getProfile() {
    const response = await apiClient.get('/auth/profile');
    return response.data;
  },

  // Выход из системы
  async logout() {
    const response = await apiClient.post('/auth/logout');
    return response.data;
  },

  // Смена пароля
  async changePassword(currentPassword, newPassword) {
    const response = await apiClient.post('/auth/change-password', {
      currentPassword,
      newPassword,
    });
    return response.data;
  },
};
```

### React Hook для аутентификации

```javascript
// src/hooks/useAuth.js
import { useState, useEffect, createContext, useContext } from 'react';
import { authAPI } from '../api/auth';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      // Проверяем аутентификацию через cookie сессию
      const userData = await authAPI.getProfile();
      setUser(userData);
    } catch (error) {
      console.error('Auth check failed:', error);
      // Пользователь не авторизован - это нормально
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      setError(null);
      const response = await authAPI.login(email, password);
      
      // Cookie устанавливается автоматически браузером
      setUser(response.user);
      return response;
    } catch (error) {
      setError(error.response?.data?.error || 'Ошибка входа');
      throw error;
    }
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Cookie удаляется автоматически сервером
      setUser(null);
    }
  };

  const register = async (userData) => {
    try {
      setError(null);
      const response = await authAPI.register(userData);
      return response;
    } catch (error) {
      setError(error.response?.data?.error || 'Ошибка регистрации');
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      error,
      login,
      logout,
      register,
      checkAuth,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
```

## 📱 Управление сессиями

```javascript
// src/api/sessions.js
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
```

### React компонент для управления сессиями

```jsx
// src/components/SessionManager.jsx
import React, { useState, useEffect } from 'react';
import { sessionsAPI } from '../api/sessions';

const SessionManager = () => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    try {
      const data = await sessionsAPI.getUserSessions();
      setSessions(data.sessions);
    } catch (error) {
      console.error('Failed to load sessions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTerminateSession = async (sessionId) => {
    try {
      await sessionsAPI.terminateSession(sessionId);
      await loadSessions(); // Перезагрузить список
    } catch (error) {
      console.error('Failed to terminate session:', error);
    }
  };

  const handleTerminateAllSessions = async () => {
    try {
      await sessionsAPI.terminateAllSessions();
      await loadSessions();
    } catch (error) {
      console.error('Failed to terminate all sessions:', error);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="session-manager">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Активные сессии</h2>
        <button 
          onClick={handleTerminateAllSessions}
          className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
        >
          Завершить все сессии
        </button>
      </div>

      <div className="space-y-4">
        {sessions.map((session) => (
          <div key={session.id} className="border p-4 rounded-lg">
            <div className="flex justify-between items-start">
              <div>
                <div className="flex items-center space-x-2">
                  <span className={`w-2 h-2 rounded-full ${
                    session.isActive ? 'bg-green-500' : 'bg-gray-400'
                  }`}></span>
                  <span className="font-medium">
                    {session.device} • {session.browser}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  {session.country} • {session.ipAddress}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Вход: {new Date(session.loginTime).toLocaleString()}
                </p>
                <p className="text-xs text-gray-500">
                  Активность: {new Date(session.lastActivity).toLocaleString()}
                </p>
              </div>
              
              {session.isActive && (
                <button
                  onClick={() => handleTerminateSession(session.sessionId)}
                  className="bg-yellow-500 text-white px-3 py-1 rounded text-sm hover:bg-yellow-600"
                >
                  Завершить
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SessionManager;
```

## 👥 Управление пользователями (для админов)

```javascript
// src/api/users.js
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
```

## 🔧 Конфигурация окружения

```bash
# .env
REACT_APP_API_URL=http://localhost:1488/api/v1

# .env.production  
REACT_APP_API_URL=https://your-api-domain.com/api/v1
```

## 🛡️ Защищенные маршруты

```jsx
// src/components/ProtectedRoute.jsx
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default ProtectedRoute;
```

## 📝 Пример использования в App.js

```jsx
// src/App.js
import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import SessionManager from './components/SessionManager';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="App">
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/sessions" 
              element={
                <ProtectedRoute>
                  <SessionManager />
                </ProtectedRoute>
              } 
            />
          </Routes>
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
```

## 🚨 Обработка ошибок

```javascript
// src/utils/errorHandler.js
export const handleApiError = (error) => {
  if (error.response) {
    // Ошибка от сервера
    const message = error.response.data?.error || 'Ошибка сервера';
    console.error('API Error:', message);
    return message;
  } else if (error.request) {
    // Нет ответа от сервера
    console.error('Network Error:', error.request);
    return 'Ошибка сети. Проверьте подключение к интернету.';
  } else {
    // Другая ошибка
    console.error('Error:', error.message);
    return 'Произошла неожиданная ошибка.';
  }
};
```

## 🔧 Конфигурация для Development

### Backend настройка (.env файл)

```env
NODE_ENV=development
PORT=1488
FRONTEND_URL=http://localhost:5173
SESSION_SECRET=your-super-secret-session-key-here
```

### Frontend настройка

#### Вариант 1: Прямые запросы с CORS (рекомендуется)

```javascript
// src/api/client.js
const API_BASE_URL = 'http://localhost:1488/api/v1';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Обязательно!
});
```

#### Вариант 2: Использование Vite Proxy

```javascript
// vite.config.js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:1488',
        changeOrigin: true,
      }
    }
  }
})
```

При использовании proxy измените `API_BASE_URL`:
```javascript
const API_BASE_URL = '/api/v1'; // Без указания хоста
```

#### Вариант 3: Create React App Proxy

```json
// package.json
{
  "proxy": "http://localhost:1488"
}
```

#### Вариант 4: Next.js Rewrites

```javascript
// next.config.js
module.exports = {
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://localhost:1488/api/:path*',
      },
    ]
  },
}
```

### Production настройка

```env
NODE_ENV=production
FRONTEND_URL=https://your-frontend-domain.com
```

В production рекомендуется использовать один домен для frontend и backend (например, через reverse proxy nginx) для упрощения работы с cookies.

## 🔄 Типы аутентификации

### 1. Сессионная аутентификация (для веб-приложений) ✅

- Использует httpOnly cookies (защита от XSS)
- Автоматически управляется браузером
- Безопасна для веб-приложений
- **Используется по умолчанию для React/Admin Panel**

### 2. API Key аутентификация (для server-to-server интеграций) 🔒

- Использует заголовок `X-API-Key`
- Предназначена ТОЛЬКО для backend-to-backend коммуникации
- **НЕ должна использоваться в браузере** (уязвимость к XSS)

## 📊 Мониторинг и отладка

```javascript
// src/utils/apiLogger.js
export const logApiCall = (method, url, data = null, response = null) => {
  if (process.env.NODE_ENV === 'development') {
    console.group(`🌐 API ${method.toUpperCase()} ${url}`);
    if (data) console.log('📤 Request:', data);
    if (response) console.log('📥 Response:', response.data);
    console.groupEnd();
  }
};
```

## 🔌 API для Server-to-Server интеграций

Если вам нужно интегрировать этот API с другим backend-сервисом, используйте специальные endpoints:

### Integration Endpoints (требуют API ключ)

```javascript
// Пример использования в Node.js backend
const axios = require('axios');

const apiClient = axios.create({
  baseURL: 'http://localhost:1488/api/v1/integration',
  headers: {
    'X-API-Key': 'your-api-key-here'
  }
});

// Получить профиль
const profile = await apiClient.get('/profile');

// Получить сессии
const sessions = await apiClient.get('/sessions');

// Завершить сессию
await apiClient.delete('/sessions/:sessionId');

// Регенерировать API ключ
const { apiKey } = await apiClient.post('/regenerate-api-key');
```

**Доступные endpoints:**
- `GET /api/v1/integration/profile` - Получить профиль
- `GET /api/v1/integration/sessions` - Список сессий
- `DELETE /api/v1/integration/sessions/:sessionId` - Завершить сессию
- `POST /api/v1/integration/regenerate-api-key` - Обновить API ключ

> **⚠️ Важно:** Эти endpoints предназначены ТОЛЬКО для server-to-server коммуникации. Не используйте их в браузере!

## 🔒 Безопасность

1. **Никогда не храните пароли в localStorage**
2. **Используйте HTTPS в продакшене**
3. **НЕ используйте API ключи в браузере** - только для backend интеграций
4. **Реализуйте автоматический логаут при неактивности**
5. **Валидируйте данные на клиенте и сервере**
6. **Храните API ключи в переменных окружения** на backend

## 📖 API Документация

Полная документация API доступна по адресу: `http://localhost:1488/api-docs`

## 🤝 Поддержка

При возникновении вопросов обращайтесь к документации API или создавайте issue в репозитории проекта.
