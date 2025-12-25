# Technical Specification Document
# Multi-Tenant SaaS Platform - Project & Task Management System

## Document Information

**Version**: 1.0  
**Date**: December 2025  
**Author**: Veerababu Palepu  
**Status**: Final

---

## 1. Project Structure

### 1.1 Overall Directory Structure

```
multi-tenant-saas/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js          # Database configuration and connection
│   │   │   └── constants.js         # Application constants
│   │   ├── controllers/
│   │   │   ├── authController.js    # Authentication endpoints
│   │   │   ├── tenantController.js  # Tenant management endpoints
│   │   │   ├── userController.js    # User management endpoints
│   │   │   ├── projectController.js # Project management endpoints
│   │   │   └── taskController.js    # Task management endpoints
│   │   ├── middleware/
│   │   │   ├── auth.js              # JWT authentication middleware
│   │   │   ├── authorize.js         # Role-based authorization middleware
│   │   │   ├── tenantFilter.js      # Tenant isolation middleware
│   │   │   ├── validate.js          # Input validation middleware
│   │   │   └── errorHandler.js      # Global error handling middleware
│   │   ├── models/
│   │   │   ├── Tenant.js            # Tenant model
│   │   │   ├── User.js              # User model
│   │   │   ├── Project.js           # Project model
│   │   │   ├── Task.js              # Task model
│   │   │   └── AuditLog.js          # Audit log model
│   │   ├── routes/
│   │   │   ├── auth.js              # Authentication routes
│   │   │   ├── tenants.js           # Tenant routes
│   │   │   ├── users.js             # User routes
│   │   │   ├── projects.js          # Project routes
│   │   │   ├── tasks.js             # Task routes
│   │   │   └── health.js            # Health check route
│   │   ├── services/
│   │   │   ├── authService.js       # Authentication business logic
│   │   │   ├── tenantService.js     # Tenant business logic
│   │   │   ├── userService.js       # User business logic
│   │   │   ├── projectService.js    # Project business logic
│   │   │   ├── taskService.js       # Task business logic
│   │   │   └── auditService.js      # Audit logging service
│   │   ├── utils/
│   │   │   ├── jwt.js               # JWT token utilities
│   │   │   ├── password.js          # Password hashing utilities
│   │   │   ├── validators.js        # Input validation functions
│   │   │   └── response.js          # Response formatting utilities
│   │   └── server.js                # Express app setup and configuration
│   ├── migrations/
│   │   ├── 001_create_tenants.sql   # Tenants table migration
│   │   ├── 002_create_users.sql     # Users table migration
│   │   ├── 003_create_projects.sql  # Projects table migration
│   │   ├── 004_create_tasks.sql     # Tasks table migration
│   │   ├── 005_create_audit_logs.sql # Audit logs table migration
│   │   └── run-migrations.js        # Migration runner script
│   ├── seeds/
│   │   ├── seed_data.sql            # Seed data SQL
│   │   └── run-seeds.js             # Seed runner script
│   ├── tests/
│   │   ├── auth.test.js             # Authentication tests
│   │   ├── tenants.test.js          # Tenant tests
│   │   ├── users.test.js            # User tests
│   │   ├── projects.test.js         # Project tests
│   │   └── tasks.test.js            # Task tests
│   ├── .dockerignore                # Docker ignore file
│   ├── Dockerfile                   # Backend Docker configuration
│   ├── package.json                 # Node.js dependencies
│   └── .env.example                 # Environment variables template
├── frontend/
│   ├── public/
│   │   ├── index.html               # HTML template
│   │   └── favicon.ico              # Favicon
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   ├── Navbar.jsx       # Navigation bar component
│   │   │   │   ├── Button.jsx       # Reusable button component
│   │   │   │   ├── Input.jsx        # Reusable input component
│   │   │   │   ├── Modal.jsx        # Reusable modal component
│   │   │   │   ├── Card.jsx         # Reusable card component
│   │   │   │   └── Loader.jsx       # Loading spinner component
│   │   │   ├── auth/
│   │   │   │   ├── RegisterForm.jsx # Tenant registration form
│   │   │   │   └── LoginForm.jsx    # Login form
│   │   │   ├── projects/
│   │   │   │   ├── ProjectCard.jsx  # Project card component
│   │   │   │   ├── ProjectForm.jsx  # Create/edit project form
│   │   │   │   └── ProjectList.jsx  # Projects list component
│   │   │   ├── tasks/
│   │   │   │   ├── TaskCard.jsx     # Task card component
│   │   │   │   ├── TaskForm.jsx     # Create/edit task form
│   │   │   │   └── TaskList.jsx     # Tasks list component
│   │   │   └── users/
│   │   │       ├── UserCard.jsx     # User card component
│   │   │       ├── UserForm.jsx     # Create/edit user form
│   │   │       └── UserList.jsx     # Users list component
│   │   ├── pages/
│   │   │   ├── RegisterPage.jsx     # Registration page
│   │   │   ├── LoginPage.jsx        # Login page
│   │   │   ├── DashboardPage.jsx    # Dashboard page
│   │   │   ├── ProjectsPage.jsx     # Projects list page
│   │   │   ├── ProjectDetailPage.jsx # Project details page
│   │   │   └── UsersPage.jsx        # Users management page
│   │   ├── services/
│   │   │   ├── api.js               # Axios instance configuration
│   │   │   ├── authService.js       # Authentication API calls
│   │   │   ├── tenantService.js     # Tenant API calls
│   │   │   ├── userService.js       # User API calls
│   │   │   ├── projectService.js    # Project API calls
│   │   │   └── taskService.js       # Task API calls
│   │   ├── utils/
│   │   │   ├── auth.js              # Auth helper functions
│   │   │   ├── storage.js           # LocalStorage utilities
│   │   │   ├── validators.js        # Form validation functions
│   │   │   └── formatters.js        # Data formatting utilities
│   │   ├── context/
│   │   │   └── AuthContext.jsx      # Authentication context
│   │   ├── hooks/
│   │   │   ├── useAuth.js           # Authentication hook
│   │   │   └── useApi.js            # API call hook
│   │   ├── routes/
│   │   │   ├── ProtectedRoute.jsx   # Protected route wrapper
│   │   │   └── AppRoutes.jsx        # Application routes
│   │   ├── styles/
│   │   │   ├── index.css            # Global styles
│   │   │   └── variables.css        # CSS variables
│   │   ├── App.jsx                  # Root component
│   │   └── index.jsx                # Entry point
│   ├── .dockerignore                # Docker ignore file
│   ├── Dockerfile                   # Frontend Docker configuration
│   ├── nginx.conf                   # Nginx configuration for production
│   ├── package.json                 # Node.js dependencies
│   └── vite.config.js               # Vite configuration
├── docs/
│   ├── images/
│   │   ├── system-architecture.png  # System architecture diagram
│   │   └── database-erd.png         # Database ERD
│   ├── research.md                  # Research document
│   ├── PRD.md                       # Product requirements document
│   ├── architecture.md              # Architecture document
│   └── technical-spec.md            # This document
├── docker-compose.yml               # Docker Compose configuration
├── .gitignore                       # Git ignore file
└── README.md                        # Project documentation
```

### 1.2 Backend Structure Explanation

**config/**: Configuration files for database, environment variables, and constants
- `database.js`: PostgreSQL connection pool configuration
- `constants.js`: Application-wide constants (roles, statuses, plans)

**controllers/**: Request handlers that process HTTP requests
- Each controller handles one module (auth, tenants, users, projects, tasks)
- Validates input, calls services, returns responses
- Thin layer - business logic in services

**middleware/**: Express middleware functions
- `auth.js`: Validates JWT tokens, attaches user to request
- `authorize.js`: Checks user roles and permissions
- `tenantFilter.js`: Automatically filters queries by tenant_id
- `validate.js`: Input validation using express-validator
- `errorHandler.js`: Centralized error handling

**models/**: Data access layer
- Each model represents a database table
- Contains CRUD operations
- Uses parameterized queries for security
- Returns promises for async operations

**routes/**: API route definitions
- Maps HTTP methods and paths to controllers
- Applies middleware (auth, validation)
- Organized by resource

**services/**: Business logic layer
- Contains complex business logic
- Orchestrates multiple model operations
- Handles transactions
- Called by controllers

**utils/**: Utility functions
- JWT token generation and verification
- Password hashing and comparison
- Input validation helpers
- Response formatting

### 1.3 Frontend Structure Explanation

**components/**: Reusable React components
- `common/`: Shared UI components (buttons, inputs, modals)
- `auth/`: Authentication-related components
- `projects/`, `tasks/`, `users/`: Feature-specific components
- Each component is self-contained with its own logic

**pages/**: Top-level page components
- Each page corresponds to a route
- Composes smaller components
- Handles page-level state and data fetching

**services/**: API integration layer
- `api.js`: Axios instance with interceptors
- Feature-specific services make API calls
- Centralized error handling

**utils/**: Helper functions
- Authentication helpers (token storage, user info)
- Form validation
- Data formatting

**context/**: React Context for global state
- `AuthContext`: User authentication state
- Provides user info and auth methods to entire app

**routes/**: Routing configuration
- `ProtectedRoute`: Wrapper for authenticated routes
- `AppRoutes`: Main routing configuration

---

## 2. Development Setup Guide

### 2.1 Prerequisites

**Required Software**:
- **Docker**: Version 24.0 or higher
- **Docker Compose**: Version 2.0 or higher
- **Git**: For version control

**Optional (for local development without Docker)**:
- **Node.js**: Version 18.0 or higher
- **PostgreSQL**: Version 15 or higher
- **npm**: Version 9.0 or higher

### 2.2 Installation Steps

#### Option 1: Docker Deployment (Recommended)

**Step 1: Clone Repository**
```bash
git clone <repository-url>
cd multi-tenant-saas
```

**Step 2: Review Environment Variables**
Environment variables are already configured in `docker-compose.yml`. No additional setup needed.

**Step 3: Start All Services**
```bash
docker-compose up -d
```

This command will:
- Pull required Docker images
- Build backend and frontend containers
- Start PostgreSQL database
- Run database migrations automatically
- Load seed data automatically
- Start all three services

**Step 4: Verify Services**
```bash
# Check container status
docker-compose ps

# Check backend health
curl http://localhost:5000/api/health

# Access frontend
# Open browser to http://localhost:3000
```

**Step 5: View Logs**
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f database
```

**Step 6: Stop Services**
```bash
docker-compose down
```

**Step 7: Clean Up (Remove Volumes)**
```bash
docker-compose down -v
```

---

#### Option 2: Local Development (Without Docker)

**Step 1: Clone Repository**
```bash
git clone <repository-url>
cd multi-tenant-saas
```

**Step 2: Setup Database**
```bash
# Install PostgreSQL 15
# Create database
createdb saas_db

# Or using psql
psql -U postgres
CREATE DATABASE saas_db;
\q
```

**Step 3: Configure Backend**
```bash
cd backend

# Copy environment template
cp .env.example .env

# Edit .env file with your settings
# DB_HOST=localhost
# DB_PORT=5432
# DB_NAME=saas_db
# DB_USER=postgres
# DB_PASSWORD=your_password
# JWT_SECRET=your_jwt_secret_min_32_characters
# PORT=5000
# NODE_ENV=development
# FRONTEND_URL=http://localhost:3000

# Install dependencies
npm install

# Run migrations
npm run migrate

# Load seed data
npm run seed

# Start backend server
npm run dev
```

**Step 4: Configure Frontend**
```bash
cd frontend

# Install dependencies
npm install

# Create .env file
echo "VITE_API_URL=http://localhost:5000" > .env

# Start frontend development server
npm run dev
```

**Step 5: Access Application**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- Health Check: http://localhost:5000/api/health

---

### 2.3 Environment Variables

#### Backend Environment Variables

**Required Variables**:

```bash
# Database Configuration
DB_HOST=database              # Database host (use 'database' for Docker, 'localhost' for local)
DB_PORT=5432                  # PostgreSQL port
DB_NAME=saas_db               # Database name
DB_USER=postgres              # Database user
DB_PASSWORD=postgres123       # Database password

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_min_32_chars_long_12345  # JWT signing secret
JWT_EXPIRES_IN=24h            # Token expiration time

# Server Configuration
PORT=5000                     # Backend server port
NODE_ENV=development          # Environment (development/production)

# CORS Configuration
FRONTEND_URL=http://frontend:3000  # Frontend URL for CORS (use 'http://frontend:3000' for Docker)
```

**Optional Variables**:
```bash
# Logging
LOG_LEVEL=info                # Logging level (debug, info, warn, error)

# Database Pool
DB_POOL_MIN=2                 # Minimum connections in pool
DB_POOL_MAX=10                # Maximum connections in pool
```

#### Frontend Environment Variables

```bash
# API Configuration
VITE_API_URL=http://localhost:5000  # Backend API URL
```

**Note**: For Docker deployment, all environment variables are defined in `docker-compose.yml` and do not need separate `.env` files.

---

### 2.4 Database Migrations

**Migration Files Location**: `backend/migrations/`

**Migration Naming Convention**: `{number}_{description}.sql`

**Running Migrations**:

**Docker**:
```bash
# Migrations run automatically on container startup
# To run manually:
docker exec -it backend npm run migrate
```

**Local Development**:
```bash
cd backend
npm run migrate
```

**Migration Runner** (`backend/migrations/run-migrations.js`):
- Reads all `.sql` files in migrations folder
- Executes them in order
- Tracks executed migrations
- Idempotent (safe to run multiple times)

---

### 2.5 Seed Data

**Seed File Location**: `backend/seeds/seed_data.sql`

**Default Seed Data**:
1. Super Admin: `superadmin@system.com` / `Admin@123`
2. Demo Tenant: `demo` subdomain
3. Demo Admin: `admin@demo.com` / `Demo@123`
4. Demo Users: `user1@demo.com`, `user2@demo.com` / `User@123`
5. Sample Projects: 2 projects
6. Sample Tasks: 5 tasks

**Running Seeds**:

**Docker**:
```bash
# Seeds run automatically on first startup
# To run manually:
docker exec -it backend npm run seed
```

**Local Development**:
```bash
cd backend
npm run seed
```

---

### 2.6 Running Tests

**Backend Tests**:
```bash
cd backend

# Run all tests
npm test

# Run specific test file
npm test -- auth.test.js

# Run with coverage
npm run test:coverage
```

**Frontend Tests**:
```bash
cd frontend

# Run all tests
npm test

# Run in watch mode
npm run test:watch
```

---

## 3. API Documentation

### 3.1 Base URL

- **Local Development**: `http://localhost:5000`
- **Docker**: `http://localhost:5000`
- **Production**: `https://your-domain.com`

### 3.2 Authentication

**All protected endpoints require JWT token in Authorization header**:

```
Authorization: Bearer <jwt-token>
```

### 3.3 API Endpoints Summary

**Total Endpoints**: 19

**Authentication** (4 endpoints):
- POST /api/auth/register-tenant
- POST /api/auth/login
- GET /api/auth/me
- POST /api/auth/logout

**Tenants** (3 endpoints):
- GET /api/tenants
- GET /api/tenants/:tenantId
- PUT /api/tenants/:tenantId

**Users** (4 endpoints):
- POST /api/tenants/:tenantId/users
- GET /api/tenants/:tenantId/users
- PUT /api/users/:userId
- DELETE /api/users/:userId

**Projects** (4 endpoints):
- POST /api/projects
- GET /api/projects
- PUT /api/projects/:projectId
- DELETE /api/projects/:projectId

**Tasks** (3 endpoints):
- POST /api/projects/:projectId/tasks
- GET /api/projects/:projectId/tasks
- PATCH /api/tasks/:taskId/status
- PUT /api/tasks/:taskId

**System** (1 endpoint):
- GET /api/health

**Detailed documentation for each endpoint is available in the architecture document.**

---

## 4. Technology Stack Details

### 4.1 Backend Technologies

**Runtime & Framework**:
- **Node.js 18+**: JavaScript runtime
- **Express.js 4+**: Web application framework

**Database**:
- **PostgreSQL 15**: Relational database
- **pg**: PostgreSQL client for Node.js

**Authentication & Security**:
- **jsonwebtoken**: JWT token generation and verification
- **bcrypt**: Password hashing
- **express-validator**: Input validation
- **cors**: Cross-origin resource sharing
- **helmet**: Security headers

**Utilities**:
- **dotenv**: Environment variable management
- **uuid**: UUID generation
- **morgan**: HTTP request logger

**Development**:
- **nodemon**: Auto-restart on file changes
- **jest**: Testing framework
- **supertest**: HTTP assertion library

### 4.2 Frontend Technologies

**Framework & Libraries**:
- **React 18+**: UI library
- **React Router 6+**: Routing
- **Axios**: HTTP client

**Build Tools**:
- **Vite**: Build tool and dev server
- **ESLint**: Code linting
- **Prettier**: Code formatting

**Styling**:
- **CSS3**: Styling
- **CSS Variables**: Theming

**Development**:
- **React Developer Tools**: Browser extension for debugging

### 4.3 DevOps Technologies

**Containerization**:
- **Docker**: Container platform
- **Docker Compose**: Multi-container orchestration

**Web Server**:
- **Nginx**: Reverse proxy and static file server (for frontend in production)

**Version Control**:
- **Git**: Source control

---

## 5. Code Standards & Best Practices

### 5.1 Backend Code Standards

**File Naming**:
- Use camelCase for JavaScript files: `authController.js`
- Use PascalCase for models: `User.js`

**Function Naming**:
- Use camelCase: `getUserById()`
- Use descriptive names: `validateUserCredentials()`

**Async/Await**:
- Prefer async/await over callbacks
- Always use try-catch for error handling

**Error Handling**:
- Use centralized error handling middleware
- Return consistent error responses
- Log errors with context

**Database Queries**:
- Always use parameterized queries
- Never concatenate user input into SQL
- Use connection pooling

**Example**:
```javascript
// Good
const result = await db.query(
  'SELECT * FROM users WHERE id = $1 AND tenant_id = $2',
  [userId, tenantId]
);

// Bad
const result = await db.query(
  `SELECT * FROM users WHERE id = '${userId}'`
);
```

### 5.2 Frontend Code Standards

**Component Naming**:
- Use PascalCase: `UserCard.jsx`
- Descriptive names: `ProjectListPage.jsx`

**Component Structure**:
```javascript
// Imports
import React, { useState, useEffect } from 'react';

// Component
const ComponentName = ({ prop1, prop2 }) => {
  // State
  const [state, setState] = useState(null);
  
  // Effects
  useEffect(() => {
    // Effect logic
  }, []);
  
  // Handlers
  const handleClick = () => {
    // Handler logic
  };
  
  // Render
  return (
    <div>
      {/* JSX */}
    </div>
  );
};

export default ComponentName;
```

**State Management**:
- Use useState for component state
- Use Context for global state
- Keep state as local as possible

**API Calls**:
- Centralize in service files
- Handle loading and error states
- Use try-catch for error handling

### 5.3 Git Commit Standards

**Commit Message Format**:
```
<type>: <subject>

<body>

<footer>
```

**Types**:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting)
- `refactor`: Code refactoring
- `test`: Adding tests
- `chore`: Maintenance tasks

**Example**:
```
feat: add user creation endpoint

- Implement POST /api/tenants/:tenantId/users
- Add input validation
- Check subscription limits
- Add audit logging

Closes #123
```

---

## 6. Troubleshooting

### 6.1 Common Issues

**Issue**: Docker containers won't start
**Solution**:
```bash
# Check if ports are already in use
netstat -ano | findstr :3000
netstat -ano | findstr :5000
netstat -ano | findstr :5432

# Stop conflicting services
# Or change ports in docker-compose.yml
```

**Issue**: Database connection failed
**Solution**:
```bash
# Check database container is running
docker-compose ps

# Check database logs
docker-compose logs database

# Verify environment variables in docker-compose.yml
```

**Issue**: Frontend can't connect to backend
**Solution**:
- Check CORS configuration in backend
- Verify VITE_API_URL in frontend
- Check backend is running: `curl http://localhost:5000/api/health`

**Issue**: JWT token invalid
**Solution**:
- Clear localStorage in browser
- Check JWT_SECRET is consistent
- Verify token hasn't expired (24 hours)

**Issue**: Migrations not running
**Solution**:
```bash
# Run migrations manually
docker exec -it backend npm run migrate

# Check migration logs
docker-compose logs backend | grep migration
```

### 6.2 Debugging

**Backend Debugging**:
```bash
# View backend logs
docker-compose logs -f backend

# Access backend container
docker exec -it backend /bin/sh

# Check environment variables
docker exec backend env
```

**Frontend Debugging**:
```bash
# View frontend logs
docker-compose logs -f frontend

# Access frontend container
docker exec -it frontend /bin/sh
```

**Database Debugging**:
```bash
# Access PostgreSQL
docker exec -it database psql -U postgres -d saas_db

# List tables
\dt

# Describe table
\d users

# Query data
SELECT * FROM tenants;
```

---

## 7. Deployment

### 7.1 Docker Deployment

**Production Deployment**:
```bash
# Build and start services
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

**Environment Configuration**:
- Update environment variables in `docker-compose.yml`
- Use strong JWT_SECRET
- Use secure database password
- Set NODE_ENV=production

### 7.2 Cloud Deployment Options

**AWS**:
- ECS (Elastic Container Service) for Docker containers
- RDS for PostgreSQL
- S3 + CloudFront for static assets

**Google Cloud**:
- Cloud Run for containers
- Cloud SQL for PostgreSQL
- Cloud Storage + CDN

**DigitalOcean**:
- App Platform for containers
- Managed PostgreSQL
- Spaces for storage

**Heroku**:
- Container Registry for Docker
- Heroku Postgres
- Easy deployment with Git

---

## 8. Performance Optimization

### 8.1 Backend Optimization

**Database**:
- Indexes on frequently queried columns (tenant_id, status, etc.)
- Connection pooling (configured in database.js)
- Pagination for large datasets
- Avoid N+1 queries

**Caching**:
- Consider Redis for session caching (future enhancement)
- Cache frequently accessed data
- Implement cache invalidation strategy

**API**:
- Compress responses (gzip)
- Limit response payload size
- Implement rate limiting

### 8.2 Frontend Optimization

**Code Splitting**:
- Lazy load routes
- Split vendor bundles
- Dynamic imports for large components

**Asset Optimization**:
- Minify CSS and JavaScript
- Optimize images
- Use CDN for static assets

**Performance**:
- Debounce search inputs
- Virtualize long lists
- Memoize expensive computations

---

## 9. Security Checklist

- [x] Passwords hashed with bcrypt
- [x] JWT tokens with expiration
- [x] Parameterized database queries
- [x] Input validation on all endpoints
- [x] CORS configured
- [x] Environment variables for secrets
- [x] HTTPS in production (deployment-specific)
- [x] Rate limiting (future enhancement)
- [x] Security headers (helmet)
- [x] Audit logging
- [x] Role-based authorization
- [x] Tenant data isolation

---

## 10. Maintenance

### 10.1 Regular Tasks

**Daily**:
- Monitor application logs
- Check error rates
- Verify backups

**Weekly**:
- Review audit logs
- Check database performance
- Update dependencies

**Monthly**:
- Security audit
- Performance review
- Capacity planning

### 10.2 Backup Strategy

**Database Backups**:
```bash
# Backup database
docker exec database pg_dump -U postgres saas_db > backup.sql

# Restore database
docker exec -i database psql -U postgres saas_db < backup.sql
```

**Automated Backups**:
- Schedule daily backups
- Retain backups for 30 days
- Test restore procedures regularly

---

## 11. Support & Resources

### 11.1 Documentation

- **README.md**: Project overview and quick start
- **docs/research.md**: Multi-tenancy analysis and technology choices
- **docs/PRD.md**: Product requirements
- **docs/architecture.md**: System architecture and API documentation
- **docs/technical-spec.md**: This document

### 11.2 External Resources

**Node.js & Express**:
- [Node.js Documentation](https://nodejs.org/docs)
- [Express.js Guide](https://expressjs.com/en/guide/routing.html)

**React**:
- [React Documentation](https://react.dev)
- [React Router](https://reactrouter.com)

**PostgreSQL**:
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [PostgreSQL Tutorial](https://www.postgresqltutorial.com/)

**Docker**:
- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose](https://docs.docker.com/compose/)

---

**End of Document**
