# Postman Collection - Adlet Sessions API

## 📦 Импорт коллекции

Полная коллекция Postman для проекта adlet-sessions была создана через MCP API.

### Информация о коллекции

- **Название:** Adlet Sessions API
- **ID коллекции:** `82bb6230-f8e4-4719-a0bf-bb4f89898f7a`
- **UID:** `16946974-82bb6230-f8e4-4719-a0bf-bb4f89898f7a`
- **Workspace:** My Workspace
- **Статистика:**
  - 6 папок (Auth, Users, Integration, Posts, Comments, Attachments)
  - 52 запроса
  - 2 переменные коллекции (baseUrl, apiKey)

### Структура коллекции

1. **Auth** (9 запросов) - Аутентификация и управление сессиями
   - Register, Login, Logout
   - Get Profile, Change Password
   - Regenerate API Key
   - Get Sessions, Terminate Session, Terminate All Sessions

2. **Users** (7 запросов) - Управление пользователями (admin only)
   - Get Users List, Get User By ID
   - Update User, Block User, Unblock User
   - Delete User, Get User Stats

3. **Integration** (4 запроса) - Server-to-server интеграции (требуют API ключ)
   - Get Profile, Get Sessions
   - Terminate Session, Regenerate API Key

4. **Posts** (13 запросов) - Управление постами
   - Create Post, Get Feed, Search Posts
   - Get Post By ID, Update Post, Delete Post
   - Like Post, Unlike Post, Repost
   - Get Post Likes, Get Post Reposts, Get Post Stats
   - Get User Posts

5. **Comments** (12 запросов) - Управление комментариями
   - Create Comment, Get Comment By ID
   - Update Comment, Delete Comment
   - Like Comment, Unlike Comment
   - Get Comment Replies, Get Comment Likes, Get Comment Stats
   - Get Post Comments, Get Post Comments Tree
   - Get User Comments

6. **Attachments** (7 запросов) - Управление вложениями к постам
   - Upload Attachment, Get Attachment, Download Attachment
   - Delete Attachment, Get Post Attachments
   - Get Attachments By Type, Get Storage Stats

### Переменные коллекции

- `baseUrl`: `http://localhost:1488` - Базовый URL API
- `apiKey`: (пустое) - API ключ для server-to-server интеграций

### Использование

1. **Сессионная аутентификация** (для веб-приложений):
   - Сначала выполните запрос `Auth > Login`
   - Cookie будет автоматически сохранена Postman
   - Все последующие запросы будут использовать сессию

2. **API ключ аутентификация** (для server-to-server):
   - Заполните переменную `apiKey` в настройках коллекции
   - Используйте запросы из папки `Integration`
   - Или включите заголовок `X-API-Key` в других запросах

### Файлы

- `postman-collection-ready.json` - Полная структура коллекции для импорта
- `create_postman_collection.py` - Скрипт для генерации коллекции

### Импорт в Postman

Коллекция уже создана в вашем Postman аккаунте через MCP API. Откройте Postman и перейдите в workspace "My Workspace" чтобы увидеть коллекцию "Adlet Sessions API".

Если нужно импортировать вручную, используйте файл `postman-collection-ready.json`.

