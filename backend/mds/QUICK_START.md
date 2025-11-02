# 🚀 Быстрый старт - React + Vite интеграция

## ⚡ За 3 минуты до запуска

### 1. Установка зависимостей

```bash
# Backend зависимости
npm install

# Frontend зависимости
cd client && npm install && cd ..
```

### 2. Инициализация базы данных

```bash
npm run seed
```

Будут созданы тестовые пользователи:
- **User:** `user@example.com` / `user123`
- **Admin:** `admin@example.com` / `admin123`

### 3. Запуск

```bash
npm run dev:all
```

### 4. Открыть в браузере

- **React App (dev):** http://localhost:5173
- **Admin Panel:** http://localhost:1488/admin
- **API Docs:** http://localhost:1488/api-docs

## 🎯 Готово!

Войдите в React приложение используя `user@example.com` / `user123`

---

## 📚 Что дальше?

### Для изучения проекта:
- Читайте [REACT_VITE_INTEGRATION_COMPLETE.md](./REACT_VITE_INTEGRATION_COMPLETE.md) - полное описание интеграции
- Читайте [CLIENT_README.md](./CLIENT_README.md) - руководство по React приложению
- Читайте [SETUP_INSTRUCTIONS.md](./SETUP_INSTRUCTIONS.md) - детальные инструкции

### Для разработки:
- Изучите код в `client/src/`
- Посмотрите как работает аутентификация в `client/src/hooks/useAuth.js`
- Изучите API клиенты в `client/src/api/`

### Для deployment:
- Читайте [DEPLOYMENT.md](./DEPLOYMENT.md) - руководство по развертыванию
- Соберите проект: `npm run build:client`
- Запустите production: `npm start`

---

## 🛠️ Команды

```bash
# Development
npm run dev              # Только backend
npm run dev:client       # Только frontend  
npm run dev:all          # Оба сервера (рекомендуется)

# Build
npm run build:client     # Собрать React для production
npm run build            # Алиас

# Production
npm start                # Запустить production сервер

# Database
npm run seed             # Пересоздать БД с тестовыми данными
```

---

## 📊 Структура URL

### Development:
- `http://localhost:5173` - React dev server (HMR)
- `http://localhost:1488/admin` - EJS админка
- `http://localhost:1488/api/v1/*` - REST API
- `http://localhost:1488/api-docs` - Swagger

### Production:
- `http://localhost:1488/app` - React приложение
- `http://localhost:1488/admin` - EJS админка
- `http://localhost:1488/api/v1/*` - REST API
- `http://localhost:1488/api-docs` - Swagger

---

## 🔥 Особенности

✅ **React 18** + **Vite** - современный стек  
✅ **Tailwind CSS** - utility-first стили  
✅ **React Router** - клиентский роутинг  
✅ **Сессионная авторизация** - через cookies  
✅ **Hot Module Replacement** - мгновенные обновления  
✅ **Монолитное развертывание** - один сервер  
✅ **Production ready** - готов к деплою  

---

## 🐛 Проблемы?

### Port уже используется?
```bash
# Проверить что использует порт
lsof -i :1488
lsof -i :5173

# Убить процесс
kill -9 <PID>
```

### Зависимости не устанавливаются?
```bash
# Очистить кэш и переустановить
rm -rf node_modules client/node_modules
npm install
cd client && npm install
```

### React приложение не загружается?
```bash
# Убедитесь что backend запущен
npm run dev

# И отдельно запустите клиент
npm run dev:client
```

---

## 📞 Помощь

Если что-то не работает:

1. Проверьте что Node.js 18+ установлен: `node -v`
2. Проверьте что зависимости установлены в обоих местах
3. Проверьте логи: `npm run dev` покажет ошибки backend
4. Откройте DevTools в браузере для ошибок frontend

---

**Успешной разработки! 🎉**

