const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Adlet Sessions API',
      version: '1.0.0',
      description: 'API для системы управления пользователями и сессиями с гексагональной архитектурой',
      contact: {
        name: 'API Support',
        email: 'support@example.com'
      }
    },
    servers: [
      {
        url: 'http://localhost:1488',
        description: 'Development server'
      },
      {
        url: 'http://localhost:3000',
        description: 'Alternative development port'
      }
    ],
    components: {
      securitySchemes: {
        ApiKeyAuth: {
          type: 'apiKey',
          in: 'header',
          name: 'X-API-Key'
        },
        SessionAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: 'connect.sid'
        }
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              description: 'User ID'
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'User email'
            },
            firstName: {
              type: 'string',
              description: 'User first name'
            },
            lastName: {
              type: 'string',
              description: 'User last name'
            },
            role: {
              type: 'string',
              enum: ['admin', 'user'],
              description: 'User role'
            },
            apiKey: {
              type: 'string',
              description: 'User API key'
            },
            isBlocked: {
              type: 'boolean',
              description: 'Whether user is blocked'
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Creation timestamp'
            }
          }
        },
        Session: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              description: 'Session ID'
            },
            userId: {
              type: 'integer',
              description: 'User ID'
            },
            sessionId: {
              type: 'string',
              description: 'Session identifier'
            },
            userAgent: {
              type: 'string',
              description: 'User agent string'
            },
            ipAddress: {
              type: 'string',
              description: 'IP address'
            },
            country: {
              type: 'string',
              description: 'Country code'
            },
            device: {
              type: 'string',
              description: 'Device type'
            },
            browser: {
              type: 'string',
              description: 'Browser information'
            },
            os: {
              type: 'string',
              description: 'Operating system'
            },
            loginTime: {
              type: 'string',
              format: 'date-time',
              description: 'Login timestamp'
            },
            lastActivity: {
              type: 'string',
              format: 'date-time',
              description: 'Last activity timestamp'
            },
            isActive: {
              type: 'boolean',
              description: 'Whether session is active'
            }
          }
        },
        Error: {
          type: 'object',
          properties: {
            error: {
              type: 'string',
              description: 'Error message'
            }
          }
        },
        Success: {
          type: 'object',
          properties: {
            message: {
              type: 'string',
              description: 'Success message'
            }
          }
        }
      }
    },
    tags: [
      {
        name: 'Auth',
        description: 'Authentication endpoints (Session-based for web apps)'
      },
      {
        name: 'Users',
        description: 'User management endpoints'
      },
      {
        name: 'Sessions',
        description: 'Session management endpoints'
      },
      {
        name: 'Integration',
        description: 'API Key endpoints for server-to-server integrations (NOT for browser use)'
      }
    ]
  },
  apis: ['./src/features/**/interfaces/api/*.js'], // Path to the API docs
};

const specs = swaggerJsdoc(options);

function setupSwagger(app) {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs, {
    customSiteTitle: 'Adlet Sessions API',
    customfavIcon: '/favicon.ico',
    swaggerOptions: {
      persistAuthorization: true,
    }
  }));

  // Serve the swagger spec as JSON
  app.get('/api-docs.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(specs);
  });

  console.log('Swagger documentation available at /api-docs');
}

module.exports = { setupSwagger, specs };
