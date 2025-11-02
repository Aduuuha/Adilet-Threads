#!/usr/bin/env python3
"""
Генерация полной структуры Postman коллекции для Adlet Sessions API
"""
import json

collection = {
    "info": {
        "name": "Adlet Sessions API",
        "description": "Полная коллекция API запросов для проекта adlet-sessions. Включает аутентификацию, управление пользователями, посты, комментарии, вложения и интеграции.",
        "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
    },
    "variable": [
        {
            "key": "baseUrl",
            "value": "http://localhost:1488",
            "type": "string"
        },
        {
            "key": "apiKey",
            "value": "",
            "type": "string",
            "description": "API ключ для server-to-server интеграций"
        }
    ],
    "item": [
        {
            "name": "Auth",
            "description": "Аутентификация и управление сессиями",
            "item": [
                {
                    "name": "Register",
                    "request": {
                        "method": "POST",
                        "header": [
                            {"key": "Content-Type", "value": "application/json"}
                        ],
                        "body": {
                            "mode": "raw",
                            "raw": json.dumps({
                                "email": "user@example.com",
                                "password": "password123",
                                "firstName": "John",
                                "lastName": "Doe"
                            }, indent=2)
                        },
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/auth/register",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "auth", "register"]
                        },
                        "description": "Регистрация нового пользователя"
                    }
                },
                {
                    "name": "Login",
                    "request": {
                        "method": "POST",
                        "header": [
                            {"key": "Content-Type", "value": "application/json"}
                        ],
                        "body": {
                            "mode": "raw",
                            "raw": json.dumps({
                                "email": "user@example.com",
                                "password": "password123"
                            }, indent=2)
                        },
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/auth/login",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "auth", "login"]
                        },
                        "description": "Вход в систему (устанавливает сессионный cookie)"
                    }
                },
                {
                    "name": "Logout",
                    "request": {
                        "method": "POST",
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/auth/logout",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "auth", "logout"]
                        },
                        "description": "Выход из системы"
                    }
                },
                {
                    "name": "Get Profile",
                    "request": {
                        "method": "GET",
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/auth/profile",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "auth", "profile"]
                        },
                        "description": "Получить профиль текущего пользователя"
                    }
                },
                {
                    "name": "Change Password",
                    "request": {
                        "method": "POST",
                        "header": [
                            {"key": "Content-Type", "value": "application/json"}
                        ],
                        "body": {
                            "mode": "raw",
                            "raw": json.dumps({
                                "currentPassword": "oldPassword",
                                "newPassword": "newPassword123"
                            }, indent=2)
                        },
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/auth/change-password",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "auth", "change-password"]
                        },
                        "description": "Изменить пароль пользователя"
                    }
                },
                {
                    "name": "Regenerate API Key",
                    "request": {
                        "method": "POST",
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/auth/regenerate-api-key",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "auth", "regenerate-api-key"]
                        },
                        "description": "Обновить API ключ пользователя"
                    }
                },
                {
                    "name": "Get Sessions",
                    "request": {
                        "method": "GET",
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/auth/sessions",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "auth", "sessions"]
                        },
                        "description": "Получить список всех сессий текущего пользователя"
                    }
                },
                {
                    "name": "Terminate Session",
                    "request": {
                        "method": "DELETE",
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/auth/sessions/:sessionId",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "auth", "sessions", ":sessionId"],
                            "variable": [
                                {"key": "sessionId", "value": ""}
                            ]
                        },
                        "description": "Завершить конкретную сессию"
                    }
                },
                {
                    "name": "Terminate All Sessions",
                    "request": {
                        "method": "DELETE",
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/auth/sessions",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "auth", "sessions"]
                        },
                        "description": "Завершить все сессии кроме текущей"
                    }
                }
            ]
        },
        {
            "name": "Users",
            "description": "Управление пользователями (требует admin прав)",
            "item": [
                {
                    "name": "Get Users List",
                    "request": {
                        "method": "GET",
                        "header": [
                            {"key": "X-API-Key", "value": "{{apiKey}}", "disabled": True}
                        ],
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/users?page=1&limit=10",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "users"],
                            "query": [
                                {"key": "page", "value": "1", "disabled": True},
                                {"key": "limit", "value": "10", "disabled": True},
                                {"key": "search", "value": "", "disabled": True},
                                {"key": "role", "value": "", "disabled": True},
                                {"key": "isBlocked", "value": "", "disabled": True}
                            ]
                        },
                        "description": "Получить список пользователей (admin only)"
                    }
                },
                {
                    "name": "Get User By ID",
                    "request": {
                        "method": "GET",
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/users/:id",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "users", ":id"],
                            "variable": [
                                {"key": "id", "value": "1"}
                            ]
                        },
                        "description": "Получить пользователя по ID"
                    }
                },
                {
                    "name": "Update User",
                    "request": {
                        "method": "PUT",
                        "header": [
                            {"key": "Content-Type", "value": "application/json"},
                            {"key": "X-API-Key", "value": "{{apiKey}}", "disabled": True}
                        ],
                        "body": {
                            "mode": "raw",
                            "raw": json.dumps({
                                "email": "updated@example.com",
                                "firstName": "Updated",
                                "lastName": "Name",
                                "role": "user"
                            }, indent=2)
                        },
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/users/:id",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "users", ":id"],
                            "variable": [
                                {"key": "id", "value": "1"}
                            ]
                        },
                        "description": "Обновить пользователя (admin only)"
                    }
                },
                {
                    "name": "Block User",
                    "request": {
                        "method": "POST",
                        "header": [
                            {"key": "X-API-Key", "value": "{{apiKey}}", "disabled": True}
                        ],
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/users/:id/block",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "users", ":id", "block"],
                            "variable": [
                                {"key": "id", "value": "1"}
                            ]
                        },
                        "description": "Заблокировать пользователя (admin only)"
                    }
                },
                {
                    "name": "Unblock User",
                    "request": {
                        "method": "POST",
                        "header": [
                            {"key": "X-API-Key", "value": "{{apiKey}}", "disabled": True}
                        ],
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/users/:id/unblock",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "users", ":id", "unblock"],
                            "variable": [
                                {"key": "id", "value": "1"}
                            ]
                        },
                        "description": "Разблокировать пользователя (admin only)"
                    }
                },
                {
                    "name": "Delete User",
                    "request": {
                        "method": "DELETE",
                        "header": [
                            {"key": "X-API-Key", "value": "{{apiKey}}", "disabled": True}
                        ],
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/users/:id",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "users", ":id"],
                            "variable": [
                                {"key": "id", "value": "1"}
                            ]
                        },
                        "description": "Удалить пользователя (admin only)"
                    }
                },
                {
                    "name": "Get User Stats",
                    "request": {
                        "method": "GET",
                        "header": [
                            {"key": "X-API-Key", "value": "{{apiKey}}", "disabled": True}
                        ],
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/users/stats",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "users", "stats"]
                        },
                        "description": "Получить статистику пользователей (admin only)"
                    }
                }
            ]
        },
        {
            "name": "Integration",
            "description": "Server-to-server интеграции (требуют API ключ, заголовок X-API-Key)",
            "item": [
                {
                    "name": "Get Profile",
                    "request": {
                        "method": "GET",
                        "header": [
                            {"key": "X-API-Key", "value": "{{apiKey}}"}
                        ],
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/integration/profile",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "integration", "profile"]
                        },
                        "description": "Получить профиль пользователя через API ключ"
                    }
                },
                {
                    "name": "Get Sessions",
                    "request": {
                        "method": "GET",
                        "header": [
                            {"key": "X-API-Key", "value": "{{apiKey}}"}
                        ],
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/integration/sessions",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "integration", "sessions"]
                        },
                        "description": "Получить список сессий через API ключ"
                    }
                },
                {
                    "name": "Terminate Session",
                    "request": {
                        "method": "DELETE",
                        "header": [
                            {"key": "X-API-Key", "value": "{{apiKey}}"}
                        ],
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/integration/sessions/:sessionId",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "integration", "sessions", ":sessionId"],
                            "variable": [
                                {"key": "sessionId", "value": ""}
                            ]
                        },
                        "description": "Завершить сессию через API ключ"
                    }
                },
                {
                    "name": "Regenerate API Key",
                    "request": {
                        "method": "POST",
                        "header": [
                            {"key": "X-API-Key", "value": "{{apiKey}}"}
                        ],
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/integration/regenerate-api-key",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "integration", "regenerate-api-key"]
                        },
                        "description": "Регенерировать API ключ (старый станет недействительным)"
                    }
                }
            ]
        },
        {
            "name": "Posts",
            "description": "Управление постами",
            "item": [
                {
                    "name": "Create Post",
                    "request": {
                        "method": "POST",
                        "header": [
                            {"key": "Content-Type", "value": "application/json"},
                            {"key": "X-API-Key", "value": "{{apiKey}}", "disabled": True}
                        ],
                        "body": {
                            "mode": "raw",
                            "raw": json.dumps({
                                "content": "Это мой первый пост!",
                                "parentPostId": None
                            }, ensure_ascii=False, indent=2),
                            "options": {
                                "raw": {
                                    "language": "json"
                                }
                            }
                        },
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/posts",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "posts"]
                        },
                        "description": "Создать новый пост"
                    }
                },
                {
                    "name": "Get Feed",
                    "request": {
                        "method": "GET",
                        "header": [
                            {"key": "X-API-Key", "value": "{{apiKey}}", "disabled": True}
                        ],
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/posts/feed?page=1&limit=20",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "posts", "feed"],
                            "query": [
                                {"key": "page", "value": "1", "disabled": True},
                                {"key": "limit", "value": "20", "disabled": True}
                            ]
                        },
                        "description": "Получить ленту постов"
                    }
                },
                {
                    "name": "Search Posts",
                    "request": {
                        "method": "GET",
                        "header": [
                            {"key": "X-API-Key", "value": "{{apiKey}}", "disabled": True}
                        ],
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/posts/search?q=query&page=1&limit=20",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "posts", "search"],
                            "query": [
                                {"key": "q", "value": "query"},
                                {"key": "page", "value": "1", "disabled": True},
                                {"key": "limit", "value": "20", "disabled": True}
                            ]
                        },
                        "description": "Поиск постов"
                    }
                },
                {
                    "name": "Get Post By ID",
                    "request": {
                        "method": "GET",
                        "header": [
                            {"key": "X-API-Key", "value": "{{apiKey}}", "disabled": True}
                        ],
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/posts/:id",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "posts", ":id"],
                            "variable": [
                                {"key": "id", "value": "1"}
                            ]
                        },
                        "description": "Получить пост по ID"
                    }
                },
                {
                    "name": "Update Post",
                    "request": {
                        "method": "PUT",
                        "header": [
                            {"key": "Content-Type", "value": "application/json"},
                            {"key": "X-API-Key", "value": "{{apiKey}}", "disabled": True}
                        ],
                        "body": {
                            "mode": "raw",
                            "raw": json.dumps({
                                "content": "Обновленное содержимое поста"
                            }, indent=2)
                        },
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/posts/:id",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "posts", ":id"],
                            "variable": [
                                {"key": "id", "value": "1"}
                            ]
                        },
                        "description": "Обновить пост"
                    }
                },
                {
                    "name": "Delete Post",
                    "request": {
                        "method": "DELETE",
                        "header": [
                            {"key": "X-API-Key", "value": "{{apiKey}}", "disabled": True}
                        ],
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/posts/:id",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "posts", ":id"],
                            "variable": [
                                {"key": "id", "value": "1"}
                            ]
                        },
                        "description": "Удалить пост"
                    }
                },
                {
                    "name": "Like Post",
                    "request": {
                        "method": "POST",
                        "header": [
                            {"key": "X-API-Key", "value": "{{apiKey}}", "disabled": True}
                        ],
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/posts/:id/like",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "posts", ":id", "like"],
                            "variable": [
                                {"key": "id", "value": "1"}
                            ]
                        },
                        "description": "Лайкнуть пост"
                    }
                },
                {
                    "name": "Unlike Post",
                    "request": {
                        "method": "POST",
                        "header": [
                            {"key": "X-API-Key", "value": "{{apiKey}}", "disabled": True}
                        ],
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/posts/:id/unlike",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "posts", ":id", "unlike"],
                            "variable": [
                                {"key": "id", "value": "1"}
                            ]
                        },
                        "description": "Убрать лайк с поста"
                    }
                },
                {
                    "name": "Repost",
                    "request": {
                        "method": "POST",
                        "header": [
                            {"key": "Content-Type", "value": "application/json"},
                            {"key": "X-API-Key", "value": "{{apiKey}}", "disabled": True}
                        ],
                        "body": {
                            "mode": "raw",
                            "raw": json.dumps({
                                "content": "Комментарий к репосту (необязательно)"
                            }, indent=2)
                        },
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/posts/:id/repost",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "posts", ":id", "repost"],
                            "variable": [
                                {"key": "id", "value": "1"}
                            ]
                        },
                        "description": "Репостнуть пост"
                    }
                },
                {
                    "name": "Get Post Likes",
                    "request": {
                        "method": "GET",
                        "header": [
                            {"key": "X-API-Key", "value": "{{apiKey}}", "disabled": True}
                        ],
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/posts/:id/likes?page=1&limit=50",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "posts", ":id", "likes"],
                            "query": [
                                {"key": "page", "value": "1", "disabled": True},
                                {"key": "limit", "value": "50", "disabled": True}
                            ],
                            "variable": [
                                {"key": "id", "value": "1"}
                            ]
                        },
                        "description": "Получить список лайков поста"
                    }
                },
                {
                    "name": "Get Post Reposts",
                    "request": {
                        "method": "GET",
                        "header": [
                            {"key": "X-API-Key", "value": "{{apiKey}}", "disabled": True}
                        ],
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/posts/:id/reposts?page=1&limit=20",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "posts", ":id", "reposts"],
                            "query": [
                                {"key": "page", "value": "1", "disabled": True},
                                {"key": "limit", "value": "20", "disabled": True}
                            ],
                            "variable": [
                                {"key": "id", "value": "1"}
                            ]
                        },
                        "description": "Получить список репостов поста"
                    }
                },
                {
                    "name": "Get Post Stats",
                    "request": {
                        "method": "GET",
                        "header": [
                            {"key": "X-API-Key", "value": "{{apiKey}}", "disabled": True}
                        ],
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/posts/:id/stats",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "posts", ":id", "stats"],
                            "variable": [
                                {"key": "id", "value": "1"}
                            ]
                        },
                        "description": "Получить статистику поста"
                    }
                },
                {
                    "name": "Get User Posts",
                    "request": {
                        "method": "GET",
                        "header": [
                            {"key": "X-API-Key", "value": "{{apiKey}}", "disabled": True}
                        ],
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/posts/user/:userId?page=1&limit=20",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "posts", "user", ":userId"],
                            "query": [
                                {"key": "page", "value": "1", "disabled": True},
                                {"key": "limit", "value": "20", "disabled": True}
                            ],
                            "variable": [
                                {"key": "userId", "value": "1"}
                            ]
                        },
                        "description": "Получить посты пользователя"
                    }
                }
            ]
        },
        {
            "name": "Comments",
            "description": "Управление комментариями",
            "item": [
                {
                    "name": "Create Comment",
                    "request": {
                        "method": "POST",
                        "header": [
                            {"key": "Content-Type", "value": "application/json"},
                            {"key": "X-API-Key", "value": "{{apiKey}}", "disabled": True}
                        ],
                        "body": {
                            "mode": "raw",
                            "raw": json.dumps({
                                "postId": 1,
                                "content": "Это комментарий к посту",
                                "parentCommentId": None
                            }, indent=2)
                        },
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/comments",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "comments"]
                        },
                        "description": "Создать новый комментарий"
                    }
                },
                {
                    "name": "Get Comment By ID",
                    "request": {
                        "method": "GET",
                        "header": [
                            {"key": "X-API-Key", "value": "{{apiKey}}", "disabled": True}
                        ],
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/comments/:id",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "comments", ":id"],
                            "variable": [
                                {"key": "id", "value": "1"}
                            ]
                        },
                        "description": "Получить комментарий по ID"
                    }
                },
                {
                    "name": "Update Comment",
                    "request": {
                        "method": "PUT",
                        "header": [
                            {"key": "Content-Type", "value": "application/json"},
                            {"key": "X-API-Key", "value": "{{apiKey}}", "disabled": True}
                        ],
                        "body": {
                            "mode": "raw",
                            "raw": json.dumps({
                                "content": "Обновленное содержимое комментария"
                            }, indent=2)
                        },
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/comments/:id",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "comments", ":id"],
                            "variable": [
                                {"key": "id", "value": "1"}
                            ]
                        },
                        "description": "Обновить комментарий"
                    }
                },
                {
                    "name": "Delete Comment",
                    "request": {
                        "method": "DELETE",
                        "header": [
                            {"key": "X-API-Key", "value": "{{apiKey}}", "disabled": True}
                        ],
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/comments/:id",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "comments", ":id"],
                            "variable": [
                                {"key": "id", "value": "1"}
                            ]
                        },
                        "description": "Удалить комментарий"
                    }
                },
                {
                    "name": "Like Comment",
                    "request": {
                        "method": "POST",
                        "header": [
                            {"key": "X-API-Key", "value": "{{apiKey}}", "disabled": True}
                        ],
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/comments/:id/like",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "comments", ":id", "like"],
                            "variable": [
                                {"key": "id", "value": "1"}
                            ]
                        },
                        "description": "Лайкнуть комментарий"
                    }
                },
                {
                    "name": "Unlike Comment",
                    "request": {
                        "method": "POST",
                        "header": [
                            {"key": "X-API-Key", "value": "{{apiKey}}", "disabled": True}
                        ],
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/comments/:id/unlike",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "comments", ":id", "unlike"],
                            "variable": [
                                {"key": "id", "value": "1"}
                            ]
                        },
                        "description": "Убрать лайк с комментария"
                    }
                },
                {
                    "name": "Get Comment Replies",
                    "request": {
                        "method": "GET",
                        "header": [
                            {"key": "X-API-Key", "value": "{{apiKey}}", "disabled": True}
                        ],
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/comments/:id/replies?page=1&limit=20",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "comments", ":id", "replies"],
                            "query": [
                                {"key": "page", "value": "1", "disabled": True},
                                {"key": "limit", "value": "20", "disabled": True}
                            ],
                            "variable": [
                                {"key": "id", "value": "1"}
                            ]
                        },
                        "description": "Получить ответы на комментарий"
                    }
                },
                {
                    "name": "Get Comment Likes",
                    "request": {
                        "method": "GET",
                        "header": [
                            {"key": "X-API-Key", "value": "{{apiKey}}", "disabled": True}
                        ],
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/comments/:id/likes?page=1&limit=50",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "comments", ":id", "likes"],
                            "query": [
                                {"key": "page", "value": "1", "disabled": True},
                                {"key": "limit", "value": "50", "disabled": True}
                            ],
                            "variable": [
                                {"key": "id", "value": "1"}
                            ]
                        },
                        "description": "Получить список лайков комментария"
                    }
                },
                {
                    "name": "Get Comment Stats",
                    "request": {
                        "method": "GET",
                        "header": [
                            {"key": "X-API-Key", "value": "{{apiKey}}", "disabled": True}
                        ],
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/comments/:id/stats",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "comments", ":id", "stats"],
                            "variable": [
                                {"key": "id", "value": "1"}
                            ]
                        },
                        "description": "Получить статистику комментария"
                    }
                },
                {
                    "name": "Get Post Comments",
                    "request": {
                        "method": "GET",
                        "header": [
                            {"key": "X-API-Key", "value": "{{apiKey}}", "disabled": True}
                        ],
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/comments/post/:postId?page=1&limit=50",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "comments", "post", ":postId"],
                            "query": [
                                {"key": "page", "value": "1", "disabled": True},
                                {"key": "limit", "value": "50", "disabled": True}
                            ],
                            "variable": [
                                {"key": "postId", "value": "1"}
                            ]
                        },
                        "description": "Получить комментарии к посту"
                    }
                },
                {
                    "name": "Get Post Comments Tree",
                    "request": {
                        "method": "GET",
                        "header": [
                            {"key": "X-API-Key", "value": "{{apiKey}}", "disabled": True}
                        ],
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/comments/post/:postId/tree?limit=100",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "comments", "post", ":postId", "tree"],
                            "query": [
                                {"key": "limit", "value": "100", "disabled": True}
                            ],
                            "variable": [
                                {"key": "postId", "value": "1"}
                            ]
                        },
                        "description": "Получить дерево комментариев к посту"
                    }
                },
                {
                    "name": "Get User Comments",
                    "request": {
                        "method": "GET",
                        "header": [
                            {"key": "X-API-Key", "value": "{{apiKey}}", "disabled": True}
                        ],
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/comments/user/:userId?page=1&limit=20",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "comments", "user", ":userId"],
                            "query": [
                                {"key": "page", "value": "1", "disabled": True},
                                {"key": "limit", "value": "20", "disabled": True}
                            ],
                            "variable": [
                                {"key": "userId", "value": "1"}
                            ]
                        },
                        "description": "Получить комментарии пользователя"
                    }
                }
            ]
        },
        {
            "name": "Attachments",
            "description": "Управление вложениями к постам",
            "item": [
                {
                    "name": "Upload Attachment",
                    "request": {
                        "method": "POST",
                        "header": [
                            {"key": "X-API-Key", "value": "{{apiKey}}", "disabled": True}
                        ],
                        "body": {
                            "mode": "formdata",
                            "formdata": [
                                {
                                    "key": "file",
                                    "type": "file",
                                    "src": []
                                }
                            ]
                        },
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/attachments/upload/:postId",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "attachments", "upload", ":postId"],
                            "variable": [
                                {"key": "postId", "value": "1"}
                            ]
                        },
                        "description": "Загрузить файл к посту (max 10MB)"
                    }
                },
                {
                    "name": "Get Attachment",
                    "request": {
                        "method": "GET",
                        "header": [
                            {"key": "X-API-Key", "value": "{{apiKey}}", "disabled": True}
                        ],
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/attachments/:id",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "attachments", ":id"],
                            "variable": [
                                {"key": "id", "value": "1"}
                            ]
                        },
                        "description": "Получить информацию о вложении"
                    }
                },
                {
                    "name": "Download Attachment",
                    "request": {
                        "method": "GET",
                        "header": [
                            {"key": "X-API-Key", "value": "{{apiKey}}", "disabled": True}
                        ],
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/attachments/:id/download",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "attachments", ":id", "download"],
                            "variable": [
                                {"key": "id", "value": "1"}
                            ]
                        },
                        "description": "Скачать файл вложения"
                    }
                },
                {
                    "name": "Delete Attachment",
                    "request": {
                        "method": "DELETE",
                        "header": [
                            {"key": "X-API-Key", "value": "{{apiKey}}", "disabled": True}
                        ],
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/attachments/:id",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "attachments", ":id"],
                            "variable": [
                                {"key": "id", "value": "1"}
                            ]
                        },
                        "description": "Удалить вложение"
                    }
                },
                {
                    "name": "Get Post Attachments",
                    "request": {
                        "method": "GET",
                        "header": [
                            {"key": "X-API-Key", "value": "{{apiKey}}", "disabled": True}
                        ],
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/attachments/post/:postId",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "attachments", "post", ":postId"],
                            "variable": [
                                {"key": "postId", "value": "1"}
                            ]
                        },
                        "description": "Получить все вложения к посту"
                    }
                },
                {
                    "name": "Get Attachments By Type",
                    "request": {
                        "method": "GET",
                        "header": [
                            {"key": "X-API-Key", "value": "{{apiKey}}", "disabled": True}
                        ],
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/attachments/type/:type?page=1&limit=20",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "attachments", "type", ":type"],
                            "query": [
                                {"key": "page", "value": "1", "disabled": True},
                                {"key": "limit", "value": "20", "disabled": True}
                            ],
                            "variable": [
                                {"key": "type", "value": "image", "description": "image, video, audio, document"}
                            ]
                        },
                        "description": "Получить вложения по типу (image, video, audio, document)"
                    }
                },
                {
                    "name": "Get Storage Stats",
                    "request": {
                        "method": "GET",
                        "header": [
                            {"key": "X-API-Key", "value": "{{apiKey}}", "disabled": True}
                        ],
                        "url": {
                            "raw": "{{baseUrl}}/api/v1/attachments/stats",
                            "host": ["{{baseUrl}}"],
                            "path": ["api", "v1", "attachments", "stats"]
                        },
                        "description": "Получить статистику хранилища (admin only)"
                    }
                }
            ]
        }
    ]
}

# Сохранить в файл
with open('postman-collection-full.json', 'w', encoding='utf-8') as f:
    json.dump(collection, f, ensure_ascii=False, indent=2)

print("Collection structure created successfully!")
print(json.dumps(collection, ensure_ascii=False, indent=2))

