# 🚀 Quick Start - Next.js + Express Session Auth

## Быстрый запуск интеграции

### 1. Запустите Express Backend

```bash
cd /Users/denisurevic/Downloads/adlet-sessions

# Убедитесь что зависимости установлены
npm install

# Запустите Express сервер
npm run dev
```

✅ Backend доступен на `http://localhost:1488`

### 2. Запустите Next.js Frontend

```bash
# В новом терминале
cd /Users/denisurevic/Downloads/adlet-sessions/nextjs-app

# Установите зависимости
npm install

# Запустите Next.js
npm run dev
```

✅ Frontend доступен на `http://localhost:3000`

### 3. Тестирование

1. Откройте `http://localhost:3000`
2. Автоматический редирект на `/login`
3. Войдите с тестовыми данными:
   - **Email**: `user@example.com`
   - **Password**: `user123`
4. Проверьте Dashboard и управление сессиями

## 📋 Что было реализовано

✅ **Express Backend (минимальные изменения)**
- Обновлены CORS настройки для Next.js
- Поддержка cross-origin session cookies
- Все API endpoints работают без изменений

✅ **Next.js 15 Frontend (полная реализация)**
- App Router с Server Components
- TypeScript типизация
- Server Actions для форм
- Middleware для защиты маршрутов
- Интеграция через session cookies

## 🏗️ Архитектура

```
Browser → Next.js (3000) → Express API (1488) → SQLite
        ← SSR HTML      ← JSON + Cookies    ←
```

## 📁 Структура проекта

```
nextjs-app/
├── src/app/
│   ├── (auth)/login/          # 🔐 Страница логина
│   ├── (dashboard)/           # 🏠 Защищенные страницы
│   │   ├── dashboard/         # Dashboard
│   │   └── sessions/          # Управление сессиями
│   ├── actions/               # Server Actions
│   ├── components/            # React компоненты
│   ├── lib/                   # API client & типы
│   └── middleware.ts          # Защита маршрутов
└── .env.local                 # Environment variables
```

## 🔧 Ключевые особенности

### 🍪 Session-Based Auth
- Express устанавливает `connect.sid` cookie
- Next.js автоматически передает cookie в запросах
- Middleware проверяет авторизацию

### ⚡ Server Components
- Данные загружаются на сервере (SSR)
- Лучшая производительность и SEO
- Нет лишней гидрации

### 🎯 Server Actions
- Формы работают без JavaScript
- Type-safe обработка данных
- Автоматическая revalidation

## 🌐 Environment Variables

### Next.js (`.env.local`)
```env
BACKEND_URL=http://localhost:1488
NODE_ENV=development
```

### Express (`.env`)
```env
NEXTJS_URL=http://localhost:3000
COOKIE_DOMAIN=localhost
```

## 🔍 Тестовые сценарии

1. **Неавторизованный доступ** → редирект на login
2. **Успешная авторизация** → dashboard с данными пользователя
3. **Управление сессиями** → просмотр и завершение сессий
4. **Logout** → очистка cookie и редирект

## 🎯 Преимущества

| Функция | React SPA | Next.js SSR |
|---------|-----------|-------------|
| Первая загрузка | 🐌 Медленная | ⚡ Быстрая |
| SEO | 🔍 Ограниченное | 🚀 Полное |
| Безопасность | 🔒 Клиентская | 🛡️ Серверная |
| TypeScript | ✅ Есть | ✅ Полная |

## 🆘 Troubleshooting

### CORS ошибки
- Убедитесь что Express запущен на порту 1488
- Проверьте NEXTJS_URL в .env

### Session cookie не передается
- Проверьте `credentials: 'include'` в API запросах
- Убедитесь что домены совпадают

### TypeScript ошибки
- Запустите `npm run build` для проверки типов

---

🎉 **Готово!** Современный Next.js frontend интегрирован с вашим Express backend!
