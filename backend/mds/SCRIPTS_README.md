# 🚀 Скрипты для запуска Adlet Sessions

Создано 5 кросс-платформенных скриптов для удобного запуска проекта на любой ОС.

## 📁 Доступные скрипты

| Скрипт | Платформа | Описание |
|--------|-----------|----------|
| `Makefile` | Linux/macOS | Классический Make (требует make) |
| `run.sh` | Linux/macOS | Bash скрипт (универсальный) |
| `run.bat` | Windows | Batch скрипт (cmd) |
| `run.ps1` | Windows | PowerShell скрипт |
| `run.js` | Все ОС | Node.js скрипт (универсальный) |

## 🎯 Рекомендуемые скрипты

### Для Windows:
- **PowerShell:** `.\run.ps1` (лучший выбор)
- **CMD:** `run.bat`
- **Node.js:** `node run.js` (универсальный)

### Для Linux/macOS:
- **Bash:** `./run.sh` (лучший выбор)
- **Make:** `make` (если установлен make)
- **Node.js:** `node run.js` (универсальный)

### Универсальный (все ОС):
- **Node.js:** `node run.js` (работает везде где есть Node.js)

## 🚀 Быстрый старт

### Первый запуск (любая ОС):

**Windows (PowerShell):**
```powershell
.\run.ps1 first-run
```

**Windows (CMD):**
```cmd
run.bat first-run
```

**Linux/macOS:**
```bash
./run.sh first-run
```

**Универсальный (Node.js):**
```bash
node run.js first-run
```

### Обычный запуск для разработки:

**Windows:**
```powershell
.\run.ps1 dev-all
```

**Linux/macOS:**
```bash
./run.sh dev-all
```

**Универсальный:**
```bash
node run.js dev-all
```

## 📋 Все команды

### Основные команды

| Команда | Описание |
|---------|----------|
| `help` | Показать справку |
| `check` | Проверить окружение (Node.js, npm) |
| `install` | Установить только backend зависимости |
| `install-all` | Установить все зависимости |
| `setup` | Полная установка + инициализация БД |
| `seed` | Инициализировать базу данных |
| `build` | Собрать React для production |
| `dev` | Запустить только backend |
| `dev-client` | Запустить только frontend |
| `dev-all` | Запустить backend + frontend |
| `start` | Production запуск |
| `clean` | Очистить node_modules и dist |
| `first-run` | Первый запуск (всё сразу) |

### Примеры использования

**Проверка окружения:**
```bash
# Windows
.\run.ps1 check

# Linux/macOS
./run.sh check

# Универсальный
node run.js check
```

**Установка зависимостей:**
```bash
# Windows
.\run.ps1 install-all

# Linux/macOS
./run.sh install-all

# Универсальный
node run.js install-all
```

**Запуск для разработки:**
```bash
# Windows
.\run.ps1 dev-all

# Linux/macOS
./run.sh dev-all

# Универсальный
node run.js dev-all
```

**Production запуск:**
```bash
# Windows
.\run.ps1 start

# Linux/macOS
./run.sh start

# Универсальный
node run.js start
```

## 🔧 Настройка прав доступа

### Linux/macOS:

Сделать скрипты исполняемыми:
```bash
chmod +x run.sh
chmod +x run.js
```

### Windows:

Для PowerShell может потребоваться разрешение:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

## 📊 Сравнение скриптов

| Функция | Makefile | run.sh | run.bat | run.ps1 | run.js |
|---------|----------|--------|---------|---------|--------|
| **Платформы** | Linux/macOS | Linux/macOS | Windows | Windows | Все |
| **Зависимости** | make | bash | cmd | PowerShell | Node.js |
| **Цветной вывод** | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Обработка ошибок** | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Проверка окружения** | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Кросс-платформа** | ❌ | ❌ | ❌ | ❌ | ✅ |
| **Простота использования** | ⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |

## 🎯 Рекомендации по выбору

### Для разработчиков:

**Если вы используете:**
- **Windows + PowerShell** → `run.ps1`
- **Windows + CMD** → `run.bat`
- **Linux/macOS** → `run.sh`
- **Разные ОС** → `run.js`
- **Docker/CI** → `run.js`

### Для команд:

**Если команда использует:**
- **Одинаковую ОС** → используйте нативный скрипт
- **Разные ОС** → используйте `run.js`
- **CI/CD** → используйте `run.js`

## 🐛 Troubleshooting

### Проблема: "Permission denied" (Linux/macOS)

```bash
chmod +x run.sh run.js
```

### Проблема: "Execution policy" (Windows PowerShell)

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### Проблема: "Command not found" (Windows CMD)

Убедитесь что Node.js в PATH:
```cmd
where node
where npm
```

### Проблема: "make: command not found" (Linux/macOS)

Установите make:
```bash
# Ubuntu/Debian
sudo apt install make

# macOS
xcode-select --install
```

### Проблема: "bash: command not found" (Windows)

Используйте PowerShell или CMD скрипты вместо bash.

## 🔄 Workflow примеры

### Первый запуск проекта:

```bash
# 1. Клонировать репозиторий
git clone <repository-url>
cd adlet-sessions

# 2. Выбрать скрипт для вашей ОС и запустить
# Windows PowerShell:
.\run.ps1 first-run

# Linux/macOS:
./run.sh first-run

# Универсальный:
node run.js first-run
```

### Ежедневная разработка:

```bash
# Запуск для разработки
.\run.ps1 dev-all    # Windows
./run.sh dev-all     # Linux/macOS
node run.js dev-all  # Универсальный

# Остановка: Ctrl+C
```

### Production deployment:

```bash
# Сборка и запуск
.\run.ps1 start      # Windows
./run.sh start       # Linux/macOS
node run.js start    # Универсальный
```

### Очистка проекта:

```bash
# Полная очистка
.\run.ps1 clean      # Windows
./run.sh clean       # Linux/macOS
node run.js clean    # Универсальный
```

## 📝 Кастомизация

### Добавление новых команд:

1. **Откройте нужный скрипт** (например, `run.js`)
2. **Добавьте новую функцию** в секцию функций
3. **Добавьте case** в switch/if блок
4. **Обновите help** с описанием команды

### Пример добавления команды "test":

```javascript
// В run.js
async function runTests() {
    colorLog('blue', 'Запуск тестов...');
    await runCommand('npm', ['test']);
    colorLog('green', '✓ Тесты завершены');
}

// В switch блок
case 'test':
    await runTests();
    break;
```

## 🎉 Заключение

Теперь у вас есть 5 способов запустить проект на любой платформе:

1. **`run.js`** - универсальный, работает везде
2. **`run.ps1`** - лучший для Windows PowerShell
3. **`run.sh`** - лучший для Linux/macOS
4. **`run.bat`** - для Windows CMD
5. **`Makefile`** - для любителей Make

**Рекомендация:** Используйте `run.js` для максимальной совместимости или нативный скрипт для вашей ОС.

---

**Готово! Выберите подходящий скрипт и начинайте разработку! 🚀**
