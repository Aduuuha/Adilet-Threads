require('dotenv').config();
require('module-alias/register');

const express = require('express');
const session = require('express-session');
const SQLiteStore = require('connect-sqlite3')(session);
const path = require('path');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const { setupSwagger } = require('@shared/infrastructure/swagger/config');
const { configureContainer } = require('@container/registrations');
const { containerMiddleware } = require('@container/middleware');
const { AppModule } = require('./AppModule');
const app = express();
const PORT = process.env.PORT || 1488;

// // Security middleware
// app.use(helmet({
//   contentSecurityPolicy: {
//     directives: {
//       defaultSrc: ["'self'"],
//       styleSrc: ["'self'", "'unsafe-inline'", "https://cdn.tailwindcss.com", "https://cdnjs.cloudflare.com"],
//       scriptSrc: ["'self'", "'unsafe-inline'"],
//       imgSrc: ["'self'", "data:", "https:"]
//     }
//   }
// }));

app.use(cors({
  origin: [
    process.env.FRONTEND_URL || 'http://localhost:5173',
    process.env.NEXTJS_URL || 'http://localhost:3000'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Cookie', 'Authorization'],
}));

app.use(morgan('combined'));

// Rate limiting - увеличен лимит для разработки
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // увеличен лимит для разработки
  message: { error: 'Too many requests from this IP, please try again later.' } // JSON формат
});
app.use(limiter);

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session configuration
app.use(session({
  store: new SQLiteStore({
    db: 'sessions.sqlite',
    dir: './data'
  }),
  secret: process.env.SESSION_SECRET || 'weweqwe12315vvv',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
    domain: process.env.COOKIE_DOMAIN || undefined
  }
}));

// View engine setup for admin panel
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'features/admin/interfaces/web/views'));
app.use('/public', express.static(path.join(__dirname, '../public')));

// Uploads static files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// React app static files (production)
app.use('/app', express.static(path.join(__dirname, '../dist/client')));

async function startServer() {
  try {
    // Configure DI container
    const appModule = new AppModule();
    const container = await configureContainer(appModule);
    
    // Enable debug mode in development
    if (process.env.NODE_ENV !== 'production') {
      container.debug(true);
    }
    
    // Add container middleware for request-scoped dependencies
    app.use(containerMiddleware(container));
    
    // Resolve controllers from container (using async resolution)
    const authController = await container.resolveAsync('AuthController');
    const userController = await container.resolveAsync('UserController');
    const integrationController = await container.resolveAsync('IntegrationController');
    const postController = await container.resolveAsync('PostController');
    const commentController = await container.resolveAsync('CommentController');
    const attachmentController = await container.resolveAsync('AttachmentController');
    const adminController = await container.resolveAsync('AdminController');
    
    // Log dependency graph in development
    if (process.env.NODE_ENV !== 'production') {
      const graph = container.getDependencyGraph();
      const stats = graph.getStats();
      console.log('\n=== Dependency Graph Statistics ===');
      console.log(`Total tokens: ${stats.totalTokens}`);
      console.log(`Total dependencies: ${stats.totalDependencies}`);
      console.log(`Circular dependencies: ${stats.circularDependencies}`);
      
      if (stats.circularDependencies > 0) {
        console.log('\n⚠️  Circular dependencies detected:');
        graph.checkCircular().forEach((cycle, index) => {
          console.log(`  ${index + 1}. ${cycle.join(' -> ')}`);
        });
      }
      
      // Validate all dependencies
      const validation = container.validate();
      if (!validation.valid) {
        console.log('\n⚠️  Type validation errors:');
        validation.errors.forEach(err => {
          console.log(`  - ${err.token}: ${err.error || JSON.stringify(err.errors)}`);
        });
      }
    }
    
    // Setup routes
    app.use('/api/v1/auth', authController.getRoutes());
    app.use('/api/v1/users', userController.getRoutes());
    app.use('/api/v1/integration', integrationController.getRoutes());
    app.use('/api/v1/posts', postController.getRoutes());
    app.use('/api/v1/comments', commentController.getRoutes());
    app.use('/api/v1/attachments', attachmentController.getRoutes());
    app.use('/admin', adminController.getRoutes());
    
    // Setup Swagger documentation
    setupSwagger(app);
    
    // React app SPA fallback - должен быть после API routes
    // app.get('/app', (req, res) => {
    //   res.sendFile(path.join(__dirname, '../client/index.html'));
    // });
    // app.get('/app/*', (req, res) => {
    //   res.sendFile(path.join(__dirname, '../client/index.html'));
    // });
    
    // Root redirect
    app.get('/', (req, res) => {
      res.redirect('/admin');
    });
    
    // Error handling
    app.use((err, req, res, next) => {
      console.error(err.stack);
      res.status(500).json({ error: 'Something went wrong!' });
    });
    
    // 404 handler
    app.use((req, res) => {
      res.status(404).json({ error: 'Not found' });
    });
    
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Admin panel (EJS): http://localhost:${PORT}/admin`);
      console.log(`User dashboard (React): http://localhost:${PORT}/app`);
      console.log(`API docs: http://localhost:${PORT}/api-docs`);
    });
    
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
