# 🚀 Быстрый старт со скриптами

## ⚡ За 30 секунд до запуска

### 1. Выберите скрипт для вашей ОС:

**Windows PowerShell (рекомендуется):**
```powershell
.\run.ps1 first-run
```

**Windows CMD:**
```cmd
run.bat first-run
```

**Linux/macOS:**
```bash
./run.sh first-run
```

**Универсальный (любая ОС):**
```bash
node run.js first-run
```

### 2. Готово! 

Скрипт автоматически:
- ✅ Проверит окружение
- ✅ Установит все зависимости
- ✅ Инициализирует БД
- ✅ Запустит приложение

### 3. Откройте в браузере:

- **React App:** http://localhost:5173
- **Admin Panel:** http://localhost:1488/admin
- **API Docs:** http://localhost:1488/api-docs

### 4. Войдите:

- **User:** `user@example.com` / `user123`
- **Admin:** `admin@example.com` / `admin123`

---

## 🎯 Обычные команды

### Запуск для разработки:
```bash
# Windows
.\run.ps1 dev-all

# Linux/macOS  
./run.sh dev-all

# Универсальный
node run.js dev-all
```

### Production запуск:
```bash
# Windows
.\run.ps1 start

# Linux/macOS
./run.sh start

# Универсальный
node run.js start
```

### Очистка проекта:
```bash
# Windows
.\run.ps1 clean

# Linux/macOS
./run.sh clean

# Универсальный
node run.js clean
```

---

## 📋 Все доступные команды

| Команда | Что делает |
|---------|------------|
| `first-run` | Первый запуск (всё сразу) |
| `dev-all` | Запуск для разработки |
| `start` | Production запуск |
| `install-all` | Установить зависимости |
| `build` | Собрать React |
| `clean` | Очистить проект |
| `check` | Проверить окружение |
| `help` | Показать справку |

---

## 🔧 Если что-то не работает

### Проблема: "Permission denied" (Linux/macOS)
```bash
chmod +x run.sh run.js
```

### Проблема: "Execution policy" (Windows)
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### Проблема: "Command not found"
Убедитесь что Node.js установлен: https://nodejs.org/

---

## 🎉 Готово!

Выберите подходящий скрипт и начинайте разработку!

**Рекомендация:** Используйте `node run.js` для максимальной совместимости.
