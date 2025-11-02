# Path Aliases - Алиасы путей

Проект использует алиасы путей для упрощения импортов и замены длинных относительных путей на короткие алиасы.

## Настроенные алиасы

### Старые алиасы (для обратной совместимости)
- `@domain` → `src/domain` (deprecated, используйте `@features/*/domain`)
- `@application` → `src/application` (deprecated, используйте `@features/*/application`)
- `@infrastructure` → `src/infrastructure` (deprecated, используйте `@features/*/infrastructure` или `@shared/infrastructure`)
- `@interfaces` → `src/interfaces` (deprecated, используйте `@features/*/interfaces`)

### Новые алиасы (feature-based структура)
- `@container` → `src/shared/infrastructure/container`
- `@modules` → `src/shared/infrastructure/container/modules`
- `@features` → `src/features`
- `@shared` → `src/shared`

## Примеры использования

### Feature-based структура

#### Импорт entities из фичи
```javascript
// User entity
const { User } = require('@features/user/domain/entities/User');

// Post entity
const { Post } = require('@features/post/domain/entities/Post');

// Comment entity
const { Comment } = require('@features/comment/domain/entities/Comment');
```

#### Импорт repositories
```javascript
// User repository
const { UserRepository } = require('@features/user/infrastructure/repositories/UserRepository');

// Post repository
const { PostRepository } = require('@features/post/infrastructure/repositories/postRepository');
```

#### Импорт services
```javascript
// User service
const { UserService } = require('@features/user/application/services/UserService');

// Post service
const { PostService } = require('@features/post/application/services/postService');
```

#### Импорт controllers
```javascript
// User controller
const { UserController } = require('@features/user/interfaces/api/UserController');

// Post controller
const { PostController } = require('@features/post/interfaces/api/postController');

// Admin controller
const { AdminController } = require('@features/admin/interfaces/web/adminController');
```

#### Импорт modules
```javascript
// User module
const { UserModule } = require('@features/user/UserModule');

// Post module
const { PostModule } = require('@features/post/PostModule');

// App module
const { AppModule } = require('./AppModule'); // или require('../../AppModule') из любой директории
```

#### Импорт shared компонентов
```javascript
// Container и inject
const { inject } = require('@container/inject');
const { Container } = require('@container/Container');
const { Module } = require('@container/Module');

// Database
const { createDatabase } = require('@shared/infrastructure/database/connection');

// Middleware
const { authMiddleware } = require('@shared/middleware/authMiddleware');
```

## Примеры для разных слоев в фичах

### Domain (доменный слой фичи)
```javascript
// User feature
const { User } = require('@features/user/domain/entities/User');
const { IUserRepository } = require('@features/user/domain/repositories/IUserRepository');

// Post feature
const { Post } = require('@features/post/domain/entities/Post');
const { Like } = require('@features/post/domain/entities/Like');
const { IPostRepository } = require('@features/post/domain/repositories/IPostRepository');
```

### Application (слой приложения фичи)
```javascript
// User service
const { UserService } = require('@features/user/application/services/UserService');

// Post service
const { PostService } = require('@features/post/application/services/postService');

// Auth service
const { AuthService } = require('@features/auth/application/services/authService');
```

### Infrastructure (инфраструктурный слой фичи)
```javascript
// User repository
const { UserRepository } = require('@features/user/infrastructure/repositories/UserRepository');

// Post repository
const { PostRepository } = require('@features/post/infrastructure/repositories/postRepository');

// Shared database
const { createDatabase } = require('@shared/infrastructure/database/connection');
```

### Interfaces (интерфейсы фичи)
```javascript
// User controller
const { UserController } = require('@features/user/interfaces/api/UserController');

// Post controller
const { PostController } = require('@features/post/interfaces/api/postController');

// Auth middleware
const { AuthMiddleware } = require('@features/auth/interfaces/middleware/AuthMiddlewareClass');
```

## Использование в модулях

```javascript
const { Module } = require('@container/Module');
const { InfrastructureModule } = require('@modules/InfrastructureModule');
const { UserModule } = require('@features/user/UserModule');

// Repositories
const { UserRepository } = require('@features/user/infrastructure/repositories/UserRepository');

// Services
const { UserService } = require('@features/user/application/services/UserService');

// Controllers
const { UserController } = require('@features/user/interfaces/api/UserController');

class UserModule extends Module {
  constructor() {
    super();
    this.imports = [InfrastructureModule];
    this.providers = [
      UserRepository,
      UserService,
      UserController
    ];
  }
}
```

## Использование в сервисах

```javascript
const { inject } = require('@container/inject');
const { Post } = require('@features/post/domain/entities/Post');

class PostService {
  postRepository = inject('PostRepository');
  userRepository = inject('UserRepository');
  
  constructor() {
    // Поля уже инициализированы
  }
  
  async createPost(userId, postData) {
    const user = await this.userRepository.findById(userId);
    // ...
  }
}
```

## Настройка

Алиасы настроены в `package.json`:

```json
{
  "_moduleAliases": {
    "@container": "src/shared/infrastructure/container",
    "@modules": "src/shared/infrastructure/container/modules",
    "@features": "src/features",
    "@shared": "src/shared"
  }
}
```

Алиасы инициализируются в `server.js` в самом начале:

```javascript
require('dotenv').config();
require('module-alias/register'); // Инициализация алиасов
```

## Преимущества новой структуры

1. **Feature cohesion**: Все код фичи в одном месте
2. **Короткие и читаемые пути** - использование алиасов вместо длинных относительных путей
3. **Легче рефакторить** - при изменении структуры нужно менять только алиасы
4. **Унифицированные пути** - одинаковые пути во всем проекте
5. **Меньше ошибок** - не нужно считать `../` при копировании путей

## Использование inject()

Функция `inject()` используется через явный импорт:

```javascript
const { inject } = require('@container/inject');

class PostService {
  postRepository = inject('PostRepository');
  userRepository = inject('UserRepository');
}
```

## Миграция со старой структуры

Чтобы мигрировать существующий код на новую структуру:

1. Замените старые алиасы на новые:
   - `@domain/entities/User` → `@features/user/domain/entities/User`
   - `@application/services/userService` → `@features/user/application/services/UserService`
   - `@infrastructure/repositories/userRepository` → `@features/user/infrastructure/repositories/UserRepository`
   - `@interfaces/api/userController` → `@features/user/interfaces/api/UserController`

2. Обновленные алиасы:
   - `@container` → теперь указывает на `src/shared/infrastructure/container`
   - `@modules` → теперь указывает на `src/shared/infrastructure/container/modules`

3. Используйте правила:
   - `../../domain` → `@features/{feature}/domain`
   - `../../infrastructure` → `@features/{feature}/infrastructure` или `@shared/infrastructure`
   - `../../../shared/infrastructure/container` → `@container`
   - `../../../features/{feature}` → `@features/{feature}`
