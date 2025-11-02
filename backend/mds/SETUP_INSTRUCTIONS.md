# Инструкции по настройке React + Vite интеграции

Это руководство поможет вам запустить проект с интегрированным React приложением.

## 📋 Предварительные требования

- Node.js 18+ и npm
- Git (опционально)

## 🚀 Первоначальная установка

### Шаг 1: Установка зависимостей backend

```bash
# Из корня проекта
npm install
```

Это установит все backend зависимости, включая `concurrently` для параллельного запуска серверов.

### Шаг 2: Установка зависимостей frontend

```bash
# Установить зависимости React приложения
cd client
npm install
cd ..
```

### Шаг 3: Инициализация базы данных

```bash
# Создать таблицы и добавить тестовых пользователей
npm run seed
```

Это создаст:
- Админа: `admin@example.com` / `admin123`
- Пользователя: `user@example.com` / `user123`

### Шаг 4: Настройка переменных окружения (опционально)

```bash
# Скопировать пример конфига
cp config.env.example .env

# Отредактировать .env при необходимости
```

## 🎯 Запуск для разработки

### Вариант 1: Все сразу (рекомендуется)

```bash
npm run dev:all
```

Это запустит:
- **Backend** на `http://localhost:1488`
- **React Dev Server** на `http://localhost:5173`

Откройте браузер:
- React приложение: `http://localhost:5173`
- EJS админка: `http://localhost:1488/admin`
- API docs: `http://localhost:1488/api-docs`

### Вариант 2: Раздельный запуск

**Terminal 1 - Backend:**
```bash
npm run dev
```

**Terminal 2 - React:**
```bash
npm run dev:client
```

### Вариант 3: Pre-build режим

Полезно для тестирования production сборки:

```bash
# Собрать React
npm run build:client

# Запустить backend
npm run dev

# Открыть http://localhost:1488/app
```

## 🏗️ Production запуск

### Подготовка к production

```bash
# 1. Установить зависимости
npm install
cd client && npm install && cd ..

# 2. Собрать React приложение
npm run build:client

# 3. Запустить в production режиме
NODE_ENV=production npm start
```

### Production структура URL:

- User Dashboard (React): `http://localhost:1488/app`
- Admin Panel (EJS): `http://localhost:1488/admin`
- API: `http://localhost:1488/api/v1/*`
- API Docs: `http://localhost:1488/api-docs`

## 📂 Структура проекта

```
adlet-sessions/
├── client/                    # React Vite приложение
│   ├── src/
│   │   ├── api/              # API клиенты (axios)
│   │   ├── components/       # React компоненты
│   │   ├── hooks/            # Custom hooks (useAuth)
│   │   ├── pages/            # Страницы приложения
│   │   ├── App.jsx           # Главный компонент
│   │   └── main.jsx          # Entry point
│   ├── vite.config.js        # Vite конфигурация
│   └── package.json          # Frontend зависимости
├── src/                       # Backend (Node.js/Express)
│   ├── application/          # Бизнес-логика
│   ├── domain/               # Доменная модель
│   ├── infrastructure/       # База данных, репозитории
│   ├── interfaces/           # API и веб-контроллеры
│   └── server.js             # Express сервер
├── dist/client/              # Собранное React приложение (после build)
└── package.json              # Backend зависимости + скрипты
```

## 🔐 Тестовые пользователи

После запуска `npm run seed`:

**Обычный пользователь:**
- Email: `user@example.com`
- Password: `user123`
- Доступ: React приложение на `/app`

**Администратор:**
- Email: `admin@example.com`
- Password: `admin123`
- Доступ: React приложение + EJS админка на `/admin`

## 🛠️ Полезные команды

### Development:
```bash
npm run dev              # Запустить backend
npm run dev:client       # Запустить React dev server
npm run dev:all          # Запустить оба сервера
```

### Build:
```bash
npm run build:client     # Собрать React для production
npm run build            # Алиас для build:client
```

### Database:
```bash
npm run seed             # Пересоздать БД с тестовыми данными
```

### Production:
```bash
npm start                # Запустить в production режиме
```

## 🔄 Workflow разработки

### Для backend разработки:

1. Запустить `npm run dev`
2. Изменить файлы в `src/`
3. Nodemon автоматически перезапустит сервер

### Для frontend разработки:

1. Запустить `npm run dev:all`
2. Изменить файлы в `client/src/`
3. Vite HMR автоматически обновит браузер
4. API запросы проксируются на backend

### Для full-stack разработки:

```bash
# Terminal 1
npm run dev:all

# Работать с обеими частями одновременно
# Hot reload работает для обеих частей
```

## 🌐 Как работает интеграция

### Development режим:

1. Vite dev server работает на порту 5173
2. Backend API работает на порту 1488
3. Vite проксирует `/api` запросы на backend
4. Cookies работают через `withCredentials: true`

```javascript
// vite.config.js
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:1488',
      changeOrigin: true,
    }
  }
}
```

### Production режим:

1. React собирается в `dist/client/`
2. Express раздаёт статику с `/app`
3. Express обрабатывает SPA fallback для `/app/*`
4. Всё работает на одном порту (1488)

```javascript
// src/server.js
app.use('/app', express.static(path.join(__dirname, '../dist/client')));

app.get('/app/*', (req, res) => {
  res.sendFile(path.join(__dirname, '../dist/client/index.html'));
});
```

## 🔧 Конфигурация

### Backend CORS (src/server.js):
```javascript
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
```

### React API клиент (client/src/api/client.js):
```javascript
const apiClient = axios.create({
  baseURL: import.meta.env.DEV 
    ? 'http://localhost:1488/api/v1' 
    : '/api/v1',
  withCredentials: true,
});
```

### React Router (client/src/App.jsx):
```javascript
<BrowserRouter basename="/app">
  {/* routes */}
</BrowserRouter>
```

## 🐛 Troubleshooting

### Проблема: "Cannot find module"
**Решение:**
```bash
# Переустановить зависимости
rm -rf node_modules client/node_modules
npm install
cd client && npm install
```

### Проблема: CORS ошибки в dev режиме
**Решение:** Убедитесь что backend запущен на порту 1488 и Vite proxy настроен правильно.

### Проблема: 404 на /app после production build
**Решение:** Убедитесь что вы запустили `npm run build:client` перед запуском сервера.

### Проблема: Cookies не работают
**Решение:** Проверьте что `withCredentials: true` установлен в axios клиенте.

### Проблема: React Router не работает после перезагрузки в production
**Решение:** Убедитесь что SPA fallback настроен в Express:
```javascript
app.get('/app/*', (req, res) => {
  res.sendFile(path.join(__dirname, '../dist/client/index.html'));
});
```

## 📚 Дополнительная документация

- [CLIENT_README.md](./CLIENT_README.md) - Детальная документация React приложения
- [README.md](./README.md) - Основная документация проекта
- [REACT_INTEGRATION.md](./REACT_INTEGRATION.md) - Руководство по интеграции React с API

## 🎓 Полезные ссылки

- [Vite Documentation](https://vitejs.dev/)
- [React Documentation](https://react.dev/)
- [Express Documentation](https://expressjs.com/)
- [React Router](https://reactrouter.com/)
- [Tailwind CSS](https://tailwindcss.com/)

## ✅ Чек-лист первого запуска

- [ ] Установлены Node.js 18+ и npm
- [ ] Выполнен `npm install` в корне
- [ ] Выполнен `npm install` в `client/`
- [ ] Выполнен `npm run seed` для создания БД
- [ ] Запущен `npm run dev:all`
- [ ] Открыт `http://localhost:5173`
- [ ] Вход выполнен с тестовым пользователем
- [ ] API запросы работают (проверить в DevTools → Network)

## 🚀 Следующие шаги

1. Изучите код в `client/src/`
2. Попробуйте добавить новую страницу
3. Посмотрите как работает аутентификация в `useAuth.js`
4. Изучите API клиенты в `client/src/api/`
5. Кастомизируйте Tailwind конфиг при необходимости

---

**Готово!** Теперь у вас работает полноценная интеграция React + Node.js с сессионной авторизацией! 🎉

