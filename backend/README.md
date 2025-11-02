# Adlet Sessions - Node.js Admin Panel + React Dashboard

Современная full-stack платформа с гексагональной архитектурой, построенная на Node.js, Express, React, SQLite с сессионной авторизацией.

## 🚀 Особенности

- **Гексагональная архитектура** - чистая архитектура с разделением на слои
- **Сессионная авторизация** - безопасная аутентификация пользователей
- **React + Vite приложение** - современный пользовательский интерфейс
- **SQLite база данных** - легкая и быстрая база данных
- **Swagger API документация** - автоматическая документация API
- **Админ панель с EJS** - серверная админка для администраторов
- **Tailwind CSS** - современные стили без ярких цветов и градиентов
- **Отслеживание сессий** - информация о устройстве, стране, времени входа
- **Монолитное развертывание** - один сервер для frontend и backend

## 📁 Структура проекта

```
adlet-sessions/
├── client/                 # React Vite приложение (frontend)
│   ├── src/
│   │   ├── api/           # API клиенты (axios)
│   │   ├── components/    # React компоненты
│   │   ├── hooks/         # Custom hooks (useAuth)
│   │   ├── pages/         # Страницы приложения
│   │   └── App.jsx        # Главный компонент
│   └── vite.config.js     # Vite конфигурация
├── src/                   # Backend (Node.js/Express)
│   ├── domain/            # Доменный слой
│   │   ├── entities/      # Бизнес-сущности
│   │   └── repositories/  # Интерфейсы репозиториев
│   ├── application/       # Слой приложения
│   │   └── services/      # Бизнес-логика (use cases)
│   ├── infrastructure/    # Инфраструктурный слой
│   │   ├── database/      # База данных
│   │   ├── repositories/  # Реализация репозиториев
│   │   └── swagger/       # Swagger конфигурация
│   └── interfaces/        # Интерфейсы
│       ├── api/           # REST API контроллеры
│       ├── web/           # Веб-контроллеры (EJS админка)
│       └── middleware/    # Middleware
└── dist/client/           # Собранное React приложение (после build)
```

## 🛠 Установка и запуск

### Быстрый старт

1. **Установка зависимостей:**
```bash
# Backend зависимости
npm install

# Frontend зависимости
cd client && npm install && cd ..
```

2. **Инициализация базы данных:**
```bash
npm run seed
```

3. **Запуск для разработки:**

**Вариант 1 - Все сразу (рекомендуется):**
```bash
npm run dev:all
```
Откройте:
- React App: `http://localhost:5173`
- Admin Panel: `http://localhost:1488/admin`
- API Docs: `http://localhost:1488/api-docs`

**Вариант 2 - Раздельно:**
```bash
# Terminal 1 - Backend
npm run dev

# Terminal 2 - React
npm run dev:client
```

4. **Production сборка и запуск:**
```bash
npm run build:client  # Собрать React
npm start             # Запустить сервер
```
Откройте: `http://localhost:1488/app`

📖 **Детальные инструкции:** Смотрите [SETUP_INSTRUCTIONS.md](./SETUP_INSTRUCTIONS.md)

## 📚 API Endpoints

### Аутентификация (`/api/v1/auth`)
- `POST /register` - Регистрация нового пользователя
- `POST /login` - Вход в систему
- `POST /logout` - Выход из системы
- `GET /profile` - Получить профиль пользователя
- `POST /change-password` - Изменить пароль
- `POST /regenerate-api-key` - Обновить API ключ
- `GET /sessions` - Получить список сессий текущего пользователя
- `DELETE /sessions/:sessionId` - Завершить конкретную сессию
- `DELETE /sessions` - Завершить все сессии кроме текущей

### Пользователи (`/api/v1/users`)
- `GET /` - Список пользователей (только админ)
- `GET /:id` - Получить пользователя по ID
- `PUT /:id` - Обновить пользователя (только админ)
- `POST /:id/block` - Заблокировать пользователя (только админ)
- `POST /:id/unblock` - Разблокировать пользователя (только админ)
- `DELETE /:id` - Удалить пользователя (только админ)
- `GET /stats` - Статистика пользователей (только админ)

### Интеграции (`/api/v1/integration`) - требуют API ключ
- `GET /profile` - Получить профиль пользователя
- `GET /sessions` - Получить список сессий
- `DELETE /sessions/:sessionId` - Завершить сессию
- `POST /regenerate-api-key` - Регенерировать API ключ

> **Примечание:** Endpoints `/api/v1/integration/*` предназначены для server-to-server интеграций и используют только API ключи (заголовок `X-API-Key`). Для веб-приложений используйте endpoints `/api/v1/auth/*` с сессионной авторизацией.

## 🎛 Пользовательские интерфейсы

### React Dashboard (Пользовательское приложение)
- **URL:** `http://localhost:1488/app` (production) или `http://localhost:5173` (dev)
- **Технологии:** React, Vite, React Router, Tailwind CSS
- **Функционал:**
  - Личный кабинет пользователя
  - Управление собственными сессиями
  - Просмотр профиля и API ключа
  - Современный responsive интерфейс

### EJS Admin Panel (Админка)
- **URL:** `http://localhost:1488/admin`
- **Технологии:** EJS, Express, Tailwind CSS
- **Функционал:**
  - Dashboard с статистикой
  - Управление всеми пользователями
  - Мониторинг всех сессий системы
  - Блокировка/разблокировка пользователей

### Вход
**Обычный пользователь:**
- Email: `user@example.com`
- Password: `user123`
- Доступ: React Dashboard

**Администратор:**
- Email: `admin@example.com`
- Password: `admin123`
- Доступ: React Dashboard + EJS Admin Panel

## 🔐 Авторизация

### Сессионная авторизация (для веб-приложений)
- Используется для веб-интерфейса (админка, React приложения)
- Сессии хранятся в SQLite с httpOnly cookies
- Автоматическое отслеживание активности
- **Рекомендуется для всех браузерных приложений**

### API Key авторизация (для server-to-server интеграций)
- Используется ТОЛЬКО для backend-to-backend коммуникации
- Заголовок: `X-API-Key: your-api-key`
- Каждый пользователь имеет уникальный API ключ
- **⚠️ ВАЖНО: НЕ используйте API ключи в браузере!** Это создает уязвимость к XSS атакам. Для веб-приложений используйте сессионную авторизацию.

## 📊 Отслеживание сессий

В сессиях сохраняется:
- **API ключ пользователя**
- **Время входа**
- **Устройство** (Desktop, Mobile, Tablet)
- **Страна** (определяется по IP)
- **Браузер и ОС**
- **IP адрес**
- **Последняя активность**

## 📖 Swagger документация

API документация доступна по адресу: `http://localhost:3000/api-docs`

## 🗄 База данных

### Таблицы:
- **users** - пользователи системы
- **sessions** - сессии пользователей

### Миграции:
Автоматическое создание таблиц при первом запуске.

## 🔧 Переменные окружения

```env
NODE_ENV=development
PORT=3000
SESSION_SECRET=your-super-secret-session-key-here
DB_PATH=./data/database.sqlite
ADMIN_DEFAULT_EMAIL=admin@example.com
ADMIN_DEFAULT_PASSWORD=admin123
```

## 🛡 Безопасность

- Пароли хешируются с помощью bcryptjs (12 раундов)
- Защита от брутфорса на эндпоинтах авторизации
- Валидация входящих данных
- Безопасные заголовки HTTP с Helmet
- Rate limiting для API
- HttpOnly cookies для защиты от XSS
- Разделение типов аутентификации: сессии для веб, API ключи для server-to-server

## 🎨 UI/UX

- **Minimalistic design** - чистый современный интерфейс
- **Tailwind CSS** - utility-first подход
- **Responsive** - адаптивный дизайн
- **Dark theme elements** - использование нейтральных цветов
- **Font Awesome icons** - современная иконография

## 📝 Скрипты

### Backend:
- `npm start` - запуск в продакшене
- `npm run dev` - запуск backend в режиме разработки (nodemon)
- `npm run seed` - инициализация базы данных с тестовыми данными
- `npm test` - запуск тестов

### Frontend:
- `npm run dev:client` - запуск React dev server
- `npm run build:client` - сборка React для production
- `npm run build` - алиас для build:client

### Full-stack:
- `npm run dev:all` - параллельный запуск backend и frontend

## 📚 Дополнительная документация

- **[SETUP_INSTRUCTIONS.md](./SETUP_INSTRUCTIONS.md)** - Детальные инструкции по установке и настройке
- **[CLIENT_README.md](./CLIENT_README.md)** - Руководство по React приложению
- **[REACT_INTEGRATION.md](./REACT_INTEGRATION.md)** - Интеграция React с API
- **[DEVELOPMENT.md](./docs/DEVELOPMENT.md)** - Руководство для разработчиков

## 🚀 Tech Stack

### Backend:
- Node.js + Express
- SQLite (database)
- EJS (templating)
- Bcrypt (hashing)
- express-session (auth)
- Swagger (API docs)

### Frontend:
- React 18
- Vite (build tool)
- React Router 6
- Axios (HTTP client)
- Tailwind CSS (styling)

## 🤝 Участие в разработке

1. Fork проект
2. Создайте feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit изменения (`git commit -m 'Add some AmazingFeature'`)
4. Push в branch (`git push origin feature/AmazingFeature`)
5. Создайте Pull Request

## 📄 Лицензия

Этот проект лицензирован под MIT License - смотрите файл [LICENSE](LICENSE) для деталей.
