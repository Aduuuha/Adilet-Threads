# Миграция на чистую сессионную аутентификацию

## 📋 Обзор изменений

Этот документ описывает изменения, внесенные для решения проблемы безопасности, при которой API ключи оставались действительными после завершения сессии.

### Проблема

1. При завершении сессии через `terminateSession` API ключ пользователя оставался активным
2. API ключи хранились в `localStorage` браузера (уязвимость к XSS атакам)
3. CORS конфигурация не поддерживала cross-origin cookies корректно

### Решение

Разделение типов аутентификации по назначению:
- **Веб-приложения (React/Admin Panel)** → только сессионная аутентификация
- **Server-to-server интеграции** → API ключи

---

## 🔧 Изменения в коде

### 1. Конфигурация CORS и Cookies

**Файл: `config.env.example`**
- ✅ Добавлена переменная `FRONTEND_URL=http://localhost:5173`

**Файл: `src/server.js`**
- ✅ CORS настроен с явным origin: `origin: process.env.FRONTEND_URL`
- ✅ Добавлен `sameSite` в cookie настройки для cross-origin запросов

```javascript
cookie: {
  secure: process.env.NODE_ENV === 'production',
  httpOnly: true,
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge: 24 * 60 * 60 * 1000
}
```

### 2. Middleware изменения

**Файл: `src/interfaces/api/authController.js`**
- ✅ Убран импорт `combinedAuthMiddleware`
- ✅ Все веб-endpoints теперь используют только `authMiddleware` (сессии):
  - `GET /api/v1/auth/profile`
  - `GET /api/v1/auth/sessions`
  - `DELETE /api/v1/auth/sessions/:sessionId`
  - `DELETE /api/v1/auth/sessions`

### 3. Новый контроллер для интеграций

**Файл: `src/interfaces/api/integrationController.js`** (НОВЫЙ)
- ✅ Создан отдельный контроллер для API-key аутентификации
- ✅ Endpoints: `/api/v1/integration/*`
- ✅ Использует только `apiKeyMiddleware`
- ✅ Включает Swagger документацию

**Доступные endpoints:**
- `GET /api/v1/integration/profile`
- `GET /api/v1/integration/sessions`
- `DELETE /api/v1/integration/sessions/:sessionId`
- `POST /api/v1/integration/regenerate-api-key`

**Файл: `src/server.js`**
- ✅ Подключен новый `IntegrationController`
- ✅ Зарегистрирован маршрут `/api/v1/integration`

### 4. Документация

**Файл: `REACT_INTEGRATION.md`**
- ✅ Убрана логика с `localStorage` для API ключей
- ✅ Упрощен `apiClient` - теперь только `withCredentials: true`
- ✅ Убраны интерсепторы для `X-API-Key`
- ✅ Упрощен `useAuth` hook - без работы с `localStorage`
- ✅ Добавлена секция "Конфигурация для Development" с примерами:
  - Прямые CORS запросы
  - Vite Proxy
  - CRA Proxy
  - Next.js Rewrites
- ✅ Обновлена секция "Типы аутентификации"
- ✅ Добавлена секция "API для Server-to-Server интеграций"
- ✅ Обновлена секция "Безопасность"

**Файл: `README.md`**
- ✅ Обновлена секция "Авторизация" с пояснениями
- ✅ Добавлено предупреждение про использование API ключей
- ✅ Обновлена секция "Безопасность"
- ✅ Добавлены интеграционные endpoints в список API

**Файл: `docs/DEVELOPMENT.md`** (НОВЫЙ)
- ✅ Создано подробное руководство по разработке
- ✅ Инструкции по настройке CORS для разных фреймворков
- ✅ Примеры конфигурации для Vite, CRA, Next.js
- ✅ Руководство по отладке
- ✅ Частые проблемы и решения

**Файл: `src/infrastructure/swagger/config.js`**
- ✅ Добавлен тег "Integration" для новых endpoints
- ✅ Обновлены описания существующих тегов
- ✅ Исправлен URL сервера на `localhost:1488`

---

## 🔄 Что изменилось для разработчиков

### До изменений

```javascript
// ❌ Небезопасный подход
const apiKey = localStorage.getItem('apiKey');
axios.create({
  headers: { 'X-API-Key': apiKey }
});
```

### После изменений

```javascript
// ✅ Безопасный подход
axios.create({
  baseURL: 'http://localhost:1488/api/v1',
  withCredentials: true // Cookie управляется браузером
});
```

---

## 📦 Обновление существующих проектов

### Для frontend разработчиков

1. **Обновите API клиент:**

```javascript
// src/api/client.js
import axios from 'axios';

const apiClient = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:1488/api/v1',
  withCredentials: true, // ОБЯЗАТЕЛЬНО!
});

// Убрать интерсептор с X-API-Key
// Убрать логику с localStorage
```

2. **Обновите useAuth hook:**

```javascript
// Убрать:
localStorage.setItem('apiKey', ...);
localStorage.getItem('apiKey');
localStorage.removeItem('apiKey');

// Cookie управляется автоматически
```

3. **Настройте .env:**

```env
REACT_APP_API_URL=http://localhost:1488/api/v1
```

4. **Backend .env:**

```env
FRONTEND_URL=http://localhost:5173
```

### Для backend интеграций

Если вам нужен программный доступ к API (не из браузера):

```javascript
const axios = require('axios');

const client = axios.create({
  baseURL: 'http://localhost:1488/api/v1/integration',
  headers: {
    'X-API-Key': process.env.API_KEY // Из .env, НЕ из localStorage!
  }
});
```

---

## ✅ Преимущества

1. **Безопасность:**
   - HttpOnly cookies защищены от XSS атак
   - API ключи изолированы от браузера
   - Завершение сессии = полное прекращение доступа

2. **Простота:**
   - Не нужно управлять токенами в коде
   - Браузер автоматически отправляет cookies
   - Меньше кода для поддержки

3. **Правильная архитектура:**
   - Четкое разделение ответственности
   - Сессии для веб, API ключи для интеграций
   - Соответствие best practices

---

## 🧪 Тестирование

### 1. Проверка сессионной аутентификации

```bash
# Login (получить cookie)
curl -c cookies.txt -X POST http://localhost:1488/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'

# Получить профиль (с cookie)
curl -b cookies.txt http://localhost:1488/api/v1/auth/profile

# Завершить сессию
curl -b cookies.txt -X POST http://localhost:1488/api/v1/auth/logout

# Попытка получить профиль после logout (должна вернуть 401)
curl -b cookies.txt http://localhost:1488/api/v1/auth/profile
```

### 2. Проверка API key аутентификации

```bash
# Получить профиль через API ключ
curl http://localhost:1488/api/v1/integration/profile \
  -H "X-API-Key: your-api-key-here"

# API ключ НЕ должен работать на /api/v1/auth/* endpoints
curl http://localhost:1488/api/v1/auth/profile \
  -H "X-API-Key: your-api-key-here"
# Должен вернуть 401
```

### 3. Проверка CORS

Откройте браузер на `http://localhost:5173` и проверьте:

1. Login устанавливает cookie
2. Последующие запросы отправляют cookie автоматически
3. Logout удаляет cookie
4. После logout запросы возвращают 401

**Chrome DevTools:**
- Application → Cookies → проверить `connect.sid`
- Network → Request Headers → проверить `Cookie`
- Network → Response Headers → проверить `Set-Cookie`

---

## 🚨 Breaking Changes

1. **API ключи больше не работают на `/api/v1/auth/*` endpoints**
   - Используйте `/api/v1/integration/*` для API ключей
   - Или переключитесь на сессионную аутентификацию

2. **Требуется `withCredentials: true` в axios**
   - Без этого cookies не будут отправляться

3. **CORS требует точного origin**
   - Настройте `FRONTEND_URL` в `.env`

---

## 📞 Поддержка

При возникновении проблем:

1. Проверьте `.env` конфигурацию
2. Убедитесь что `withCredentials: true`
3. Проверьте CORS headers в браузере
4. См. [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) для troubleshooting

---

## 📚 Дополнительные ресурсы

- [REACT_INTEGRATION.md](REACT_INTEGRATION.md) - Интеграция с React
- [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) - Руководство по разработке
- [Swagger API Docs](http://localhost:1488/api-docs) - API документация

---

**Дата миграции:** $(date)
**Версия:** 1.1.0

