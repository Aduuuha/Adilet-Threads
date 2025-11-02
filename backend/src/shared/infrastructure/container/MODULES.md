# Модульная система DI

Модульная система для DI контейнера, похожая на Angular Modules, с поддержкой импортов, экспортов и ленивой загрузки.

## Базовая структура модуля

```javascript
const { Module } = require('./Module');

class MyModule extends Module {
  constructor() {
    super();
    this.imports = []; // Импортируемые модули
    this.providers = []; // Провайдеры для регистрации
    this.exports = []; // Экспортируемые провайдеры
  }

  configure(container) {
    // Регистрация зависимостей
  }

  async onInit(container) {
    // Асинхронная инициализация
  }
}
```

## Созданные модули

### InfrastructureModule
- Экспорты: `Database`
- Предоставляет базовую инфраструктуру (база данных)

### UserModule
- Импорты: `InfrastructureModule`
- Провайдеры: `UserRepository`, `UserService`, `UserController`
- Экспорты: `UserService`, `UserRepository`

### PostModule
- Импорты: `InfrastructureModule`, `UserModule`
- Провайдеры: `PostRepository`, `LikeRepository`, `PostService`, `PostController`
- Экспорты: `PostService`, `PostRepository`, `LikeRepository`

### CommentModule
- Импорты: `InfrastructureModule`, `UserModule`, `PostModule`
- Провайдеры: `CommentRepository`, `CommentService`, `CommentController`
- Экспорты: `CommentService`, `CommentRepository`

### AttachmentModule
- Импорты: `InfrastructureModule`, `UserModule`, `PostModule`
- Провайдеры: `AttachmentRepository`, `AttachmentService`, `AttachmentController`
- Экспорты: `AttachmentService`, `AttachmentRepository`

### AuthModule
- Импорты: `InfrastructureModule`, `UserModule`
- Провайдеры: `SessionRepository`, `AuthService`, `SessionService`, `AuthController`
- Экспорты: `AuthService`, `SessionService`, `SessionRepository`

### AdminModule
- Импорты: `AuthModule`, `UserModule`
- Провайдеры: `AdminController`, `IntegrationController`
- Экспорты: `AdminController`, `IntegrationController`

### AppModule
- Импорты: Все функциональные модули
- Главный модуль приложения

## Использование

### Базовое использование

```javascript
const { Container } = require('./Container');
const { AppModule } = require('../../AppModule');

const container = new Container();
const appModule = new AppModule();
await container.loadModule(appModule);

// Теперь все зависимости доступны
const userService = container.resolve('UserService');
```

### Ленивая загрузка модуля

```javascript
const container = new Container();

// Загрузка модуля по требованию
const module = await container.loadModuleLazy(() => {
  return require('./modules/MyLazyModule').MyLazyModule;
});
```

### Создание собственного модуля

```javascript
const { Module } = require('./Module');
const { MyService } = require('../services/myService');
const { MyController } = require('../controllers/myController');

class MyModule extends Module {
  constructor() {
    super();
    this.imports = [new InfrastructureModule()];
    this.providers = [
      MyService,
      MyController
    ];
    this.exports = ['MyService'];
  }
}
```

## Преимущества

1. **Организация**: Логическое группирование связанных зависимостей
2. **Переиспользование**: Модули можно импортировать где нужно
3. **Инкапсуляция**: Контроль экспортов и видимости
4. **Ленивая загрузка**: Модули загружаются по требованию
5. **Масштабируемость**: Легко добавлять новые модули
6. **Тестирование**: Можно создавать тестовые модули с моками

## Загрузка модулей

### Загрузка одного модуля

```javascript
await container.loadModule(myModule);
```

### Загрузка нескольких модулей

```javascript
await container.loadModules([module1, module2, module3]);
```

### Ленивая загрузка

```javascript
const module = await container.loadModuleLazy(() => new MyModule());
```

## Проверка загруженных модулей

```javascript
if (container.isModuleLoaded(myModule)) {
  console.log('Module is loaded');
}
```

