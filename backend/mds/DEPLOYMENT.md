# Deployment Guide - Руководство по развертыванию

Это руководство описывает различные способы развертывания Adlet Sessions в production.

## 📋 Подготовка к deployment

### 1. Environment Variables

Создайте `.env` файл в корне проекта:

```env
NODE_ENV=production
PORT=1488
SESSION_SECRET=your-very-secure-random-secret-here
FRONTEND_URL=https://yourdomain.com
DB_PATH=./data/database.sqlite
ADMIN_DEFAULT_EMAIL=admin@yourdomain.com
ADMIN_DEFAULT_PASSWORD=secure-admin-password
```

⚠️ **Важно:** Используйте сильные случайные значения для `SESSION_SECRET` и `ADMIN_DEFAULT_PASSWORD`!

Генерация случайного secret:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 2. Сборка проекта

```bash
# Установить все зависимости
npm install
cd client && npm install && cd ..

# Собрать React приложение
npm run build:client

# Инициализировать базу данных (первый раз)
npm run seed
```

## 🚀 Методы deployment

### Метод 1: Традиционный VPS/Server

#### Требования:
- Node.js 18+
- npm
- PM2 (process manager)

#### Шаги:

1. **Установите PM2 глобально:**
```bash
npm install -g pm2
```

2. **Клонируйте проект и настройте:**
```bash
git clone <repository-url>
cd adlet-sessions

# Установка зависимостей
npm install
cd client && npm install && cd ..

# Настройка .env
nano .env

# Сборка frontend
npm run build:client

# Инициализация БД
npm run seed
```

3. **Запустите с PM2:**
```bash
pm2 start src/server.js --name adlet-sessions
pm2 save
pm2 startup
```

4. **Настройте Nginx как reverse proxy:**

Создайте `/etc/nginx/sites-available/adlet-sessions`:

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    # Redirect HTTP to HTTPS (после настройки SSL)
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com;

    # SSL сертификаты (Let's Encrypt)
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    # Proxy к Node.js приложению
    location / {
        proxy_pass http://localhost:1488;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Кэширование статических файлов React
    location ~* ^/app/assets/.*\.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        proxy_pass http://localhost:1488;
        proxy_cache_valid 200 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

Активируйте конфигурацию:
```bash
sudo ln -s /etc/nginx/sites-available/adlet-sessions /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

5. **Установите SSL сертификат с Let's Encrypt:**
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

#### PM2 команды для управления:

```bash
pm2 list                    # Список процессов
pm2 logs adlet-sessions     # Логи
pm2 restart adlet-sessions  # Перезапуск
pm2 stop adlet-sessions     # Остановка
pm2 delete adlet-sessions   # Удаление
pm2 monit                   # Мониторинг
```

### Метод 2: Docker

#### Требования:
- Docker
- Docker Compose (опционально)

#### С Docker Compose (рекомендуется):

1. **Создайте `.env` файл:**
```env
SESSION_SECRET=your-secret-here
ADMIN_DEFAULT_EMAIL=admin@example.com
ADMIN_DEFAULT_PASSWORD=admin123
```

2. **Запустите:**
```bash
docker-compose up -d
```

3. **Управление:**
```bash
docker-compose ps           # Статус
docker-compose logs -f      # Логи
docker-compose restart      # Перезапуск
docker-compose down         # Остановка
```

#### Без Docker Compose:

1. **Соберите образ:**
```bash
docker build -t adlet-sessions .
```

2. **Запустите контейнер:**
```bash
docker run -d \
  --name adlet-sessions \
  -p 1488:1488 \
  -e NODE_ENV=production \
  -e SESSION_SECRET=your-secret-here \
  -v $(pwd)/data:/app/data \
  adlet-sessions
```

3. **Управление:**
```bash
docker ps                       # Статус
docker logs -f adlet-sessions   # Логи
docker restart adlet-sessions   # Перезапуск
docker stop adlet-sessions      # Остановка
```

### Метод 3: Heroku

1. **Подготовьте `Procfile`:**
```
web: npm start
```

2. **Добавьте в package.json:**
```json
{
  "engines": {
    "node": "18.x"
  },
  "scripts": {
    "heroku-postbuild": "cd client && npm install && npm run build && cd .."
  }
}
```

3. **Deploy:**
```bash
heroku create your-app-name
heroku config:set SESSION_SECRET=your-secret-here
heroku config:set NODE_ENV=production
git push heroku main
```

### Метод 4: DigitalOcean App Platform

1. **Создайте `app.yaml`:**
```yaml
name: adlet-sessions
services:
- name: web
  environment_slug: node-js
  github:
    repo: your-username/adlet-sessions
    branch: main
  build_command: npm install && cd client && npm install && cd .. && npm run build:client
  run_command: npm start
  envs:
  - key: NODE_ENV
    value: production
  - key: SESSION_SECRET
    value: ${SESSION_SECRET}
  - key: PORT
    value: "8080"
  http_port: 8080
```

2. **Deploy через DigitalOcean dashboard или CLI:**
```bash
doctl apps create --spec app.yaml
```

### Метод 5: AWS (EC2 + RDS)

Для масштабируемого production deployment:

1. **EC2 instance** - запуск Node.js приложения
2. **RDS (PostgreSQL)** - замена SQLite (требует модификации кода)
3. **S3** - хранение статических файлов (опционально)
4. **CloudFront** - CDN для статики (опционально)
5. **Load Balancer** - балансировка нагрузки

Подробная инструкция для AWS выходит за рамки этого документа.

## 🔄 CI/CD Pipeline

### GitHub Actions Example

Создайте `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
    
    - name: Install dependencies
      run: |
        npm install
        cd client && npm install && cd ..
    
    - name: Build React
      run: npm run build:client
    
    - name: Deploy to server
      uses: easingthemes/ssh-deploy@main
      env:
        SSH_PRIVATE_KEY: ${{ secrets.SSH_PRIVATE_KEY }}
        REMOTE_HOST: ${{ secrets.REMOTE_HOST }}
        REMOTE_USER: ${{ secrets.REMOTE_USER }}
        TARGET: /var/www/adlet-sessions
    
    - name: Restart application
      uses: appleboy/ssh-action@master
      with:
        host: ${{ secrets.REMOTE_HOST }}
        username: ${{ secrets.REMOTE_USER }}
        key: ${{ secrets.SSH_PRIVATE_KEY }}
        script: |
          cd /var/www/adlet-sessions
          pm2 restart adlet-sessions
```

## 📊 Мониторинг и логирование

### PM2 Monitoring

```bash
# Встроенный мониторинг
pm2 monit

# Web dashboard (PM2 Plus)
pm2 link <secret> <public>
```

### Logrotate (для VPS)

Создайте `/etc/logrotate.d/adlet-sessions`:

```
/home/user/.pm2/logs/*.log {
    daily
    rotate 14
    compress
    delaycompress
    notifempty
    missingok
    copytruncate
}
```

### Health Check Endpoint

Добавьте в `src/server.js`:

```javascript
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});
```

## 🔒 Security Checklist

- [ ] Используйте HTTPS (SSL сертификат)
- [ ] Сильные пароли и секреты
- [ ] Ограничьте доступ к БД файлу
- [ ] Настройте firewall (только 80, 443, SSH порты)
- [ ] Регулярные бэкапы базы данных
- [ ] Обновляйте зависимости (`npm audit`)
- [ ] Настройте rate limiting
- [ ] Используйте Helmet для security headers
- [ ] Мониторинг и алерты

## 💾 Backup Strategy

### Автоматический backup БД:

Создайте cron job:

```bash
# Редактировать crontab
crontab -e

# Добавьте (backup каждый день в 2 AM)
0 2 * * * cp /path/to/adlet-sessions/data/database.sqlite /path/to/backups/database-$(date +\%Y\%m\%d).sqlite
```

### Backup script:

```bash
#!/bin/bash
# backup.sh

BACKUP_DIR="/path/to/backups"
DB_PATH="/path/to/adlet-sessions/data/database.sqlite"
DATE=$(date +%Y%m%d-%H%M%S)

# Создать backup
cp $DB_PATH $BACKUP_DIR/database-$DATE.sqlite

# Удалить старые backups (старше 30 дней)
find $BACKUP_DIR -name "database-*.sqlite" -mtime +30 -delete

echo "Backup completed: database-$DATE.sqlite"
```

Запускайте через cron:
```bash
0 2 * * * /path/to/backup.sh >> /var/log/adlet-backup.log 2>&1
```

## 🔄 Обновление production

### Zero-downtime deployment с PM2:

```bash
# На сервере
cd /path/to/adlet-sessions

# Pull изменения
git pull origin main

# Установить новые зависимости
npm install
cd client && npm install && cd ..

# Собрать новую версию React
npm run build:client

# Reload с zero-downtime
pm2 reload adlet-sessions
```

### С Docker:

```bash
# Пересобрать образ
docker-compose build

# Обновить с минимальным downtime
docker-compose up -d
```

## 📈 Scaling

### Horizontal Scaling с PM2 Cluster:

```javascript
// ecosystem.config.js
module.exports = {
  apps: [{
    name: 'adlet-sessions',
    script: './src/server.js',
    instances: 'max',  // Использовать все CPU cores
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 1488
    }
  }]
}
```

Запуск:
```bash
pm2 start ecosystem.config.js
```

### Load Balancing с Nginx:

```nginx
upstream adlet_backend {
    least_conn;
    server localhost:1488;
    server localhost:1489;
    server localhost:1490;
}

server {
    location / {
        proxy_pass http://adlet_backend;
    }
}
```

## 🆘 Troubleshooting

### Проблема: Port уже используется
```bash
# Найти процесс
lsof -i :1488
# или
netstat -tuln | grep 1488

# Убить процесс
kill -9 <PID>
```

### Проблема: Permission denied для БД
```bash
chmod 755 data/
chmod 644 data/*.sqlite
```

### Проблема: Out of memory
Увеличьте Node.js memory limit:
```bash
NODE_OPTIONS="--max-old-space-size=2048" npm start
```

## 📞 Поддержка

При возникновении проблем с deployment:
1. Проверьте логи: `pm2 logs` или `docker logs`
2. Проверьте environment variables
3. Убедитесь что все зависимости установлены
4. Проверьте firewall и порты

---

**Готово!** Ваше приложение успешно развернуто в production! 🚀

