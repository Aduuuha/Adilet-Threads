# React Client - Руководство разработчика

Это React приложение на Vite, интегрированное с Adlet Sessions backend.

## 📁 Структура проекта

```
client/
├── src/
│   ├── api/                   # API клиенты
│   │   ├── client.js         # Axios instance с настройками
│   │   ├── auth.js           # Аутентификация API
│   │   └── sessions.js       # Управление сессиями API
│   ├── components/           # React компоненты
│   │   ├── Layout.jsx        # Главный layout с навигацией
│   │   └── ProtectedRoute.jsx # HOC для защищенных роутов
│   ├── hooks/                # Custom hooks
│   │   └── useAuth.js        # Auth контекст и хук
│   ├── pages/                # Страницы приложения
│   │   ├── LoginPage.jsx     # Страница входа
│   │   ├── DashboardPage.jsx # Главная страница
│   │   └── SessionsPage.jsx  # Управление сессиями
│   ├── App.jsx               # Главный компонент с роутингом
│   ├── main.jsx              # Entry point
│   └── index.css             # Tailwind CSS импорты
├── public/                    # Статические файлы
├── index.html                # HTML шаблон
├── vite.config.js            # Конфигурация Vite
├── tailwind.config.js        # Конфигурация Tailwind
└── package.json              # Зависимости клиента
```

## 🚀 Запуск для разработки

### Вариант 1: Параллельный запуск (рекомендуется)

Запустить backend и frontend одновременно:

```bash
# Из корня проекта
npm run dev:all
```

Это запустит:
- Backend на `http://localhost:1488`
- Frontend dev server на `http://localhost:5173`

Vite автоматически проксирует API запросы на backend.

### Вариант 2: Раздельный запуск

**Terminal 1 - Backend:**
```bash
npm run dev
```

**Terminal 2 - Frontend:**
```bash
npm run dev:client
# или
cd client && npm run dev
```

### Вариант 3: Pre-build режим

Собрать React и запустить только backend:

```bash
npm run build:client
npm run dev
```

Откройте `http://localhost:1488/app`

## 🔧 Доступные команды

### В корне проекта:

```bash
npm run dev              # Запуск backend (nodemon)
npm run dev:client       # Запуск frontend dev server
npm run dev:all          # Запуск backend + frontend одновременно
npm run build:client     # Production сборка React
npm run build            # Алиас для build:client
npm start                # Production запуск backend
```

### В папке client/:

```bash
npm run dev              # Vite dev server
npm run build            # Production сборка
npm run preview          # Превью production сборки
```

## 🌐 URL структура

### Development mode:
- Frontend dev: `http://localhost:5173/` (Vite)
- Backend API: `http://localhost:1488/api/v1/*`
- Admin panel: `http://localhost:1488/admin`

### Production mode:
- User dashboard: `http://localhost:1488/app`
- Admin panel: `http://localhost:1488/admin`
- API: `http://localhost:1488/api/v1/*`

## 🔐 Аутентификация

Приложение использует **сессионную аутентификацию через cookies**:

- Cookies устанавливаются автоматически при логине
- `withCredentials: true` включен в axios
- Сессии хранятся в SQLite на backend
- HttpOnly cookies для защиты от XSS

### Тестовые пользователи:

**Обычный пользователь:**
```
Email: user@example.com
Password: user123
```

**Администратор:**
```
Email: admin@example.com
Password: admin123
```

## 📦 Технологии

- **React 18** - UI библиотека
- **Vite** - Сборщик и dev server
- **React Router 6** - Клиентский роутинг
- **Axios** - HTTP клиент
- **Tailwind CSS** - Utility-first CSS фреймворк

## 🎨 Styling

Проект использует Tailwind CSS. Конфигурация в `tailwind.config.js`.

Для добавления кастомных стилей:

```css
/* src/index.css */
@layer components {
  .btn-primary {
    @apply px-4 py-2 bg-gray-800 text-white rounded hover:bg-gray-700;
  }
}
```

## 🔄 Работа с API

### API клиент (axios)

Настроенный axios instance находится в `src/api/client.js`:

```javascript
import apiClient from './api/client';

// Автоматически использует правильный baseURL
const response = await apiClient.get('/auth/profile');
```

### Доступные API модули:

**auth.js** - Аутентификация:
```javascript
import { authAPI } from './api/auth';

await authAPI.login(email, password);
await authAPI.logout();
await authAPI.getProfile();
```

**sessions.js** - Управление сессиями:
```javascript
import { sessionsAPI } from './api/sessions';

await sessionsAPI.getUserSessions();
await sessionsAPI.terminateSession(sessionId);
await sessionsAPI.terminateAllSessions();
```

## 🛡️ Protected Routes

Защищенные роуты используют компонент `ProtectedRoute`:

```jsx
<Route
  path="/dashboard"
  element={
    <ProtectedRoute>
      <DashboardPage />
    </ProtectedRoute>
  }
/>
```

## 🎯 Auth Context

Использование auth контекста:

```jsx
import { useAuth } from './hooks/useAuth';

function MyComponent() {
  const { user, loading, login, logout } = useAuth();

  if (loading) return <div>Loading...</div>;
  if (!user) return <div>Not authenticated</div>;

  return <div>Welcome, {user.email}</div>;
}
```

## 📱 Добавление новых страниц

1. Создайте компонент в `src/pages/`:
```jsx
// src/pages/NewPage.jsx
import Layout from '../components/Layout';

const NewPage = () => {
  return (
    <Layout>
      <div>Your content</div>
    </Layout>
  );
};

export default NewPage;
```

2. Добавьте роут в `App.jsx`:
```jsx
<Route
  path="/new-page"
  element={
    <ProtectedRoute>
      <NewPage />
    </ProtectedRoute>
  }
/>
```

3. Добавьте ссылку в навигацию (`Layout.jsx`).

## 🏗️ Production сборка

### Локальная сборка:

```bash
# Собрать React приложение
npm run build:client

# Запустить production сервер
NODE_ENV=production npm start
```

Собранные файлы будут в `dist/client/`.

### Deployment:

1. Установить зависимости:
```bash
npm install
cd client && npm install
```

2. Собрать клиент:
```bash
npm run build:client
```

3. Запустить сервер:
```bash
NODE_ENV=production npm start
```

Express будет раздавать собранное React приложение на `/app`.

## 🐛 Debugging

### React DevTools
Установите [React DevTools](https://react.dev/learn/react-developer-tools) для отладки компонентов.

### API запросы
Откройте DevTools → Network для просмотра API запросов.

### Console logging
API клиент логирует ошибки в консоль:
```javascript
// src/api/client.js
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    // ...
  }
);
```

## 🔥 Hot Module Replacement (HMR)

Vite поддерживает HMR out of the box. Изменения в коде автоматически обновляются в браузере без полной перезагрузки страницы.

## 📝 Environment Variables

Vite использует `import.meta.env` для переменных окружения:

```javascript
// Dev/Prod автоматически
const apiUrl = import.meta.env.DEV 
  ? 'http://localhost:1488/api/v1' 
  : '/api/v1';

// Кастомные переменные (префикс VITE_)
const myVar = import.meta.env.VITE_MY_VARIABLE;
```

Создайте `.env.local` в папке `client/` для локальных переменных:
```env
VITE_API_URL=http://localhost:1488/api/v1
```

## 🚨 Troubleshooting

### Проблема: CORS ошибки
**Решение:** Убедитесь, что backend запущен и CORS настроен правильно в `src/server.js`.

### Проблема: 401 Unauthorized
**Решение:** Проверьте, что `withCredentials: true` установлен в axios клиенте.

### Проблема: Assets не загружаются после сборки
**Решение:** Проверьте `base: '/app/'` в `vite.config.js`.

### Проблема: React Router не работает на production
**Решение:** Убедитесь, что Express настроен на SPA fallback:
```javascript
app.get('/app/*', (req, res) => {
  res.sendFile(path.join(__dirname, '../dist/client/index.html'));
});
```

## 📚 Дополнительные ресурсы

- [Vite Documentation](https://vitejs.dev/)
- [React Documentation](https://react.dev/)
- [React Router](https://reactrouter.com/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Axios Documentation](https://axios-http.com/)

## 🤝 Участие в разработке

1. Следуйте существующему code style
2. Используйте функциональные компоненты с хуками
3. Избегайте inline стилей, используйте Tailwind
4. Пишите читаемый код с комментариями
5. Тестируйте изменения в dev режиме перед коммитом

---

**Вопросы?** Смотрите основной [README.md](../README.md) или [REACT_INTEGRATION.md](../REACT_INTEGRATION.md) для более детальной информации об интеграции.

