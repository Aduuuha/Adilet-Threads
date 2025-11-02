# DI Container

Продвинутый DI контейнер для внедрения зависимостей в JavaScript с поддержкой scope'ов, async initialization, lifecycle hooks, dependency graph и множества других функций.

## Основные возможности

- ✅ **Декларативная регистрация** через статические свойства классов
- ✅ **Multiple scopes**: singleton, transient, request-scoped
- ✅ **Async initialization** для асинхронных операций
- ✅ **Lifecycle hooks** для управления жизненным циклом
- ✅ **Dependency graph** для анализа зависимостей
- ✅ **Circular dependency resolution** через Proxy
- ✅ **Type validation** на runtime
- ✅ **Nested containers** для модульной архитектуры
- ✅ **Lazy loading** для оптимизации
- ✅ **Conditional registration** для условной регистрации
- ✅ **Debugging tools** для диагностики
- ✅ **Request-scoped dependencies** для многопользовательских приложений

## Использование

### Определение зависимостей в классе

Добавьте статическое свойство `dependencies` в ваш класс:

```javascript
class PostService {
  static dependencies = ['PostRepository', 'UserRepository', 'LikeRepository'];
  
  constructor(postRepository, userRepository, likeRepository) {
    this.postRepository = postRepository;
    this.userRepository = userRepository;
    this.likeRepository = likeRepository;
  }
}
```

### Регистрация в контейнере

#### Базовое использование

```javascript
const container = new Container();

// Регистрация через bind (автоматическое разрешение зависимостей)
container.bind(PostService, 'PostService');

// Ручная регистрация
container.singleton('Database', () => createDatabase());
container.singleton('PostRepository', (container) => {
  const db = container.resolve('Database');
  return new PostRepository(db);
});
```

#### Scope'ы жизненного цикла

```javascript
// Singleton - один экземпляр на все приложение
container.singleton('UserService', () => new UserService());

// Transient - новый экземпляр при каждом resolve
container.transient('Helper', () => new Helper());

// Request-scoped - один экземпляр на запрос
container.requestScope('RequestService', (container, context) => {
  return new RequestService(context.requestId);
});
```

#### Async initialization

```javascript
// Регистрация с async factory
container.singleton('Database', async () => {
  const db = await createDatabase();
  await db.connect();
  return db;
});

// Разрешение async зависимости
const db = await container.resolveAsync('Database');
```

#### Factory с контекстом

```javascript
container.singleton('ConfigService', (container, context) => {
  return new ConfigService({
    requestId: context?.requestId,
    environment: process.env.NODE_ENV
  });
});

// При resolve передается контекст
const context = { requestId: '123', user: req.user };
const config = container.resolve('ConfigService', context);
```

#### Conditional registration

```javascript
// Регистрация только если условие выполнено
container.registerWhen(
  'EmailService',
  () => new SMTPEmailService(),
  () => process.env.EMAIL_PROVIDER === 'smtp'
);

// Или через options
container.singleton('EmailService', () => new SMTPEmailService(), {
  condition: process.env.EMAIL_PROVIDER === 'smtp'
});
```

#### Lifecycle hooks

```javascript
container.singleton('Database', async () => {
  const db = await createDatabase();
  return db;
}, {
  onCreated: async (instance, container, context) => {
    await instance.connect();
    console.log('Database connected');
  },
  onDestroyed: (instance, container, context) => {
    instance.close();
    console.log('Database closed');
  },
  onResolved: (instance, container, context) => {
    console.log('Database resolved');
  }
});
```

#### Type validation

```javascript
container.bind(PostService, 'PostService', {
  validateTypes: true,
  expectedTypes: {
    'PostRepository': PostRepository,
    'UserRepository': UserRepository
  }
});

// Валидация всех зависимостей
const validation = container.validate();
if (!validation.valid) {
  console.error('Validation errors:', validation.errors);
}
```

#### Token/Interface binding

```javascript
const { Token } = require('./container/Token');

// Использование токенов
const IPostRepository = Token.symbol('IPostRepository');
container.bind(PostRepository, IPostRepository);
container.singleton(IPostRepository, () => new PostRepository());

// Алиасы
const PostRepo = Token.alias(IPostRepository, 'PostRepo');
container.bindTo('PostRepo', IPostRepository);
```

#### Lazy loading

```javascript
// Ленивая загрузка - разрешается только при первом обращении
container.lazy('HeavyService', () => require('./HeavyService'));

const service = container.resolve('HeavyService'); // Загружается только здесь
```

#### Nested containers

```javascript
// Создание дочернего контейнера
const parentContainer = new Container();
parentContainer.singleton('SharedService', () => new SharedService());

const childContainer = parentContainer.createChild();
childContainer.singleton('ChildService', () => new ChildService());

// Дочерний контейнер наследует регистрации родителя
const shared = childContainer.resolve('SharedService'); // Из родителя
const child = childContainer.resolve('ChildService'); // Из дочернего
```

#### Разрешение циклических зависимостей

```javascript
// Автоматическое разрешение через Proxy
container.singleton('ServiceA', (container) => {
  const serviceB = container.resolve('ServiceB'); // Lazy proxy
  return new ServiceA(serviceB);
}, {
  allowCircular: true // Разрешает циклические зависимости
});

// Или явно через Proxy
const serviceA = container.resolveWithProxy('ServiceA');
```

### Request-scoped dependencies

#### Express middleware

```javascript
const { containerMiddleware } = require('./infrastructure/container/middleware');

app.use(containerMiddleware(container));

// В контроллере
app.get('/posts', (req, res) => {
  // req.diContext содержит контекст запроса
  const requestService = container.resolve('RequestService', req.diContext);
  // ...
});
```

#### Ручное управление контекстом

```javascript
const context = container.createRequestContext('request-123');

try {
  const service = container.resolve('RequestService', context);
  // Использование service
} finally {
  container.clearRequestContext(context);
}
```

### Dependency Graph

```javascript
// Получение графа зависимостей
const graph = container.getDependencyGraph();

// Визуализация
console.log(graph.visualize({ format: 'text' }));
console.log(graph.visualize({ format: 'json' }));

// Проверка циклических зависимостей
const cycles = graph.checkCircular();
if (cycles.length > 0) {
  console.log('Circular dependencies:', cycles);
}

// Получение зависимостей
const deps = graph.getDependencies('PostService');
const dependents = graph.getDependents('UserRepository');

// Статистика
const stats = graph.getStats();
console.log('Total tokens:', stats.totalTokens);
console.log('Average dependencies:', stats.averageDependencies);
```

### Debugging Tools

```javascript
// Включение режима отладки
container.debug(true);

// Список всех зарегистрированных зависимостей
const list = container.list();
console.log(list);

// Статистика использования
const stats = container.getStats();
console.log('Resolutions:', stats.resolutions);
console.log('Errors:', stats.errors);

// Трассировка разрешения зависимости
const trace = container.trace('PostService');
console.log(trace);
```

## API Reference

### Container Methods

#### Регистрация

- `register(token, factory, options)` - Регистрация зависимости
- `singleton(token, factory, options)` - Регистрация singleton
- `transient(token, factory, options)` - Регистрация transient
- `requestScope(token, factory, options)` - Регистрация request-scoped
- `lazy(token, factory, options)` - Регистрация lazy
- `bind(Class, tokenName, options)` - Автоматическая регистрация класса
- `bindTo(token, targetToken)` - Привязка алиаса
- `registerWhen(token, factory, condition, options)` - Условная регистрация

#### Разрешение

- `resolve(token, context)` - Разрешение зависимости (синхронное)
- `resolveAsync(token, context)` - Разрешение зависимости (асинхронное)
- `resolveWithProxy(token, context)` - Разрешение через Proxy для циклов

#### Request Context

- `createRequestContext(requestId)` - Создание контекста запроса
- `clearRequestContext(context)` - Очистка контекста запроса

#### Управление

- `has(token)` - Проверка регистрации
- `clear()` - Очистка всех регистраций
- `debug(enabled)` - Включение/выключение режима отладки

#### Анализ

- `getDependencyGraph()` - Получение графа зависимостей
- `visualize(options)` - Визуализация графа
- `checkCircular()` - Проверка циклических зависимостей
- `list()` - Список всех зарегистрированных зависимостей
- `getStats()` - Статистика использования
- `trace(token)` - Трассировка разрешения зависимости
- `validate()` - Валидация всех зависимостей

#### Nested Containers

- `createChild()` - Создание дочернего контейнера

### Options

При регистрации зависимости можно указать следующие опции:

```javascript
{
  lifecycle: 'singleton' | 'transient' | 'request' | 'lazy',
  condition: boolean | (container, context) => boolean,
  validateTypes: boolean,
  expectedTypes: { [token]: Type },
  allowCircular: boolean,
  onCreated: (instance, container, context) => void | Promise,
  onDestroyed: (instance, container, context) => void,
  onResolved: (instance, container, context) => void
}
```

## Примеры использования

### Пример 1: Базовое использование

```javascript
const { Container } = require('./infrastructure/container/Container');

class UserService {
  static dependencies = ['UserRepository'];
  constructor(userRepository) {
    this.userRepository = userRepository;
  }
}

class UserRepository {
  static dependencies = ['Database'];
  constructor(database) {
    this.db = database;
  }
}

const container = new Container();
container.singleton('Database', () => createDatabase());
container.bind(UserRepository, 'UserRepository');
container.bind(UserService, 'UserService');

const userService = container.resolve('UserService');
```

### Пример 2: Request-scoped с Express

```javascript
const express = require('express');
const { containerMiddleware } = require('./container/middleware');

const app = express();
const container = new Container();

container.requestScope('RequestTracker', (container, context) => {
  return new RequestTracker(context.requestId);
});

app.use(containerMiddleware(container));

app.get('/api/endpoint', (req, res) => {
  const tracker = container.resolve('RequestTracker', req.diContext);
  tracker.track('endpoint-hit');
  res.json({ success: true });
});
```

### Пример 3: Async initialization

```javascript
container.singleton('Database', async () => {
  const db = await createDatabase();
  await db.connect();
  return db;
});

// При старте приложения
async function start() {
  const db = await container.resolveAsync('Database');
  console.log('Database ready');
}
```

### Пример 4: Dependency Graph

```javascript
// После регистрации всех зависимостей
const graph = container.getDependencyGraph();

// Визуализация
console.log(graph.visualize({ format: 'text' }));

// Проверка проблем
const cycles = graph.checkCircular();
if (cycles.length > 0) {
  console.error('Circular dependencies:', cycles);
}

const stats = graph.getStats();
console.log('Dependency graph stats:', stats);
```

## Преимущества

1. **Декларативность**: зависимости видны в определении класса
2. **Гибкость**: поддержка различных паттернов и сценариев
3. **Безопасность**: валидация типов и обнаружение проблем
4. **Отладка**: инструменты для анализа и диагностики
5. **Производительность**: lazy loading и оптимизация разрешения
6. **Масштабируемость**: nested containers для модульной архитектуры

## Миграция

Миграция с простого контейнера на расширенный:

1. Все существующие `container.resolve()` продолжают работать
2. Добавьте `containerMiddleware` для request-scoped зависимостей
3. Используйте `resolveAsync` для async зависимостей
4. Включите `debug` режим для разработки
5. Используйте `getDependencyGraph()` для анализа

## Дополнительная информация

Смотрите примеры в `src/infrastructure/container/registrations.js` и `src/server.js`.