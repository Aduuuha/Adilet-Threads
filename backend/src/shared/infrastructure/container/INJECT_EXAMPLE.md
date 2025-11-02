# Inject Function - Примеры использования

Функция `inject()` позволяет внедрять зависимости в конструкторе класса или как поля класса (class fields), аналогично Angular или NestJS.

**Важно:** Нужно импортировать `inject` через `require('@container/inject')` в каждом файле, где используется.

## Использование в конструкторе

```javascript
const { inject } = require('@container/inject');

class UserService {
  constructor() {
    this.userRepository = inject('UserRepository');
  }

  async getUserById(id) {
    return await this.userRepository.findById(id);
  }
}
```

## Использование как поле класса (Class Fields)

```javascript
const { inject } = require('@container/inject');

class CommentService {
  // Поля класса - инициализируются до конструктора
  commentRepository = inject('CommentRepository');
  postRepository = inject('PostRepository');
  userRepository = inject('UserRepository');
  likeRepository = inject('LikeRepository');
  
  constructor() {
    // Поля уже инициализированы здесь
  }

  async createComment(userId, commentData) {
    const user = await this.userRepository.findById(userId);
    // ...
  }
}
```

## Комбинация полей класса и конструктора

```javascript
const { inject } = require('@container/inject');

class PostService {
  // Некоторые зависимости как поля класса
  postRepository = inject('PostRepository');
  userRepository = inject('UserRepository');
  
  constructor() {
    // Другие зависимости в конструкторе
    this.likeRepository = inject('LikeRepository');
    this.commentRepository = inject('CommentRepository');
  }

  async createPost(userId, postData) {
    const user = await this.userRepository.findById(userId);
    // ...
  }
}
```

## Несколько зависимостей (конструктор)

```javascript
const { inject } = require('@container/inject');

class PostService {
  constructor() {
    this.postRepository = inject('PostRepository');
    this.userRepository = inject('UserRepository');
    this.likeRepository = inject('LikeRepository');
    this.commentRepository = inject('CommentRepository');
    this.attachmentRepository = inject('AttachmentRepository');
  }

  async createPost(userId, postData) {
    const user = await this.userRepository.findById(userId);
    // ...
  }
}
```

## Несколько зависимостей (поля класса)

```javascript
const { inject } = require('@container/inject');

class PostService {
  // Все зависимости как поля класса
  postRepository = inject('PostRepository');
  userRepository = inject('UserRepository');
  likeRepository = inject('LikeRepository');
  commentRepository = inject('CommentRepository');
  attachmentRepository = inject('AttachmentRepository');
  
  constructor() {
    // Поля уже инициализированы
  }

  async createPost(userId, postData) {
    const user = await this.userRepository.findById(userId);
    // ...
  }
}
```

## Асинхронное внедрение

```javascript
const { inject } = require('@container/inject');

class DatabaseService {
  constructor() {
    // Асинхронное внедрение
    this.database = inject.async('Database');
  }

  async init() {
    // Ждем разрешения зависимости
    this.db = await this.database;
  }
}
```

## Структура модулей

### AppModule (главный модуль)

```javascript
const { Module } = require('../Module');
const { InfrastructureModule } = require('./InfrastructureModule');
const { UserModule } = require('./UserModule');
const { PostModule } = require('./PostModule');

class AppModule extends Module {
  constructor() {
    super();
    // Импортируем модули (классы, не экземпляры)
    this.imports = [
      InfrastructureModule,
      UserModule,
      PostModule
    ];
  }
}
```

### Функциональный модуль

```javascript
const { Module } = require('../Module');
const { InfrastructureModule } = require('./InfrastructureModule');
const { UserRepository } = require('../../../infrastructure/repositories/userRepository');
const { UserService } = require('../../../application/services/userService');
const { UserController } = require('../../../interfaces/api/userController');

class UserModule extends Module {
  constructor() {
    super();
    // Импортируем зависимости (классы модулей)
    this.imports = [InfrastructureModule];
    
    // Регистрируем провайдеры (классы)
    this.providers = [
      UserRepository,
      UserService,
      UserController
    ];
    
    // Экспортируем для использования в других модулях
    this.exports = ['UserService', 'UserRepository'];
  }
}
```

## Миграция со статических зависимостей

### Старый способ (static dependencies)

```javascript
class PostService {
  static dependencies = ['PostRepository', 'UserRepository'];
  
  constructor(postRepository, userRepository) {
    this.postRepository = postRepository;
    this.userRepository = userRepository;
  }
}
```

### Новый способ (inject в конструкторе)

```javascript
const { inject } = require('@container/inject');

class PostService {
  constructor() {
    this.postRepository = inject('PostRepository');
    this.userRepository = inject('UserRepository');
  }
}
```

### Новый способ (inject как поля класса)

```javascript
const { inject } = require('@container/inject');

class PostService {
  postRepository = inject('PostRepository');
  userRepository = inject('UserRepository');
  
  constructor() {
    // Поля уже инициализированы
  }
}
```

## Важные моменты

1. **inject() работает в конструкторах и полях класса** - функцию можно вызывать только во время создания экземпляра через контейнер
2. **Поля класса инициализируются до конструктора** - но контекст inject() устанавливается до создания экземпляра, так что оба способа работают
3. **Класс должен быть зарегистрирован в модуле** - класс должен быть в списке `providers` модуля
4. **Обратная совместимость** - статический массив `dependencies` все еще поддерживается
5. **Можно смешивать** - можно использовать поля класса для одних зависимостей и конструктор для других

## Пример полной структуры

```javascript
// 1. Сервис с inject (как поля класса)
const { inject } = require('@container/inject');

class PostService {
  // Зависимости как поля класса
  postRepository = inject('PostRepository');
  userRepository = inject('UserRepository');
  
  constructor() {
    // Поля уже инициализированы
  }
}

// 2. Модуль регистрирует сервис
const { Module } = require('@container/Module');
const { InfrastructureModule } = require('@modules/InfrastructureModule');
const { UserModule } = require('@modules/UserModule');
const { PostRepository } = require('@infrastructure/repositories/postRepository');
const { PostController } = require('@interfaces/api/postController');

class PostModule extends Module {
  constructor() {
    super();
    this.imports = [InfrastructureModule, UserModule];
    this.providers = [PostRepository, PostService, PostController];
    this.exports = ['PostService'];
  }
}

// 3. AppModule импортирует модуль
const { AppModule } = require('../../AppModule');

// 4. Загрузка в контейнере
const { Container } = require('@container/Container');
const container = new Container();
await container.loadModule(new AppModule());

// 5. Использование
const postService = container.resolve('PostService');
```

