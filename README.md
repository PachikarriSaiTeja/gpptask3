# Multi-Tenant SaaS Platform - Project & Task Management System

## 🎯 Project Overview

A production-ready, multi-tenant SaaS application where multiple organizations (tenants) can independently register, manage their teams, create projects, and track tasks. The system ensures complete data isolation between tenants, implements role-based access control (RBAC), and enforces subscription plan limits.

## 🏗️ Architecture

- **Backend**: Node.js + Express.js
- **Frontend**: React
- **Database**: PostgreSQL
- **Authentication**: JWT (JSON Web Tokens)
- **Containerization**: Docker + Docker Compose

## 🚀 Quick Start

### Prerequisites

- Docker and Docker Compose installed
- Ports 3000, 5000, and 5432 available

### One-Command Deployment

```bash
docker-compose up -d
```

This will start all three services:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Database**: PostgreSQL on port 5432

### Health Check

```bash
curl http://localhost:5000/api/health
```

## 📋 Default Credentials

### Super Admin
- Email: `superadmin@system.com`
- Password: `Admin@123`

### Demo Tenant Admin
- Email: `admin@demo.com`
- Password: `Demo@123`
- Subdomain: `demo`

### Demo Users
- Email: `user1@demo.com` / Password: `User@123`
- Email: `user2@demo.com` / Password: `User@123`

## 🔑 Key Features

### Multi-Tenancy
- Complete data isolation between tenants
- Subdomain-based tenant identification
- Tenant-specific subscription plans

### Role-Based Access Control
- **Super Admin**: System-level administrator
- **Tenant Admin**: Organization administrator
- **User**: Regular team member

### Subscription Plans
- **Free**: 5 users, 3 projects
- **Pro**: 25 users, 15 projects
- **Enterprise**: 100 users, 50 projects

## 📚 API Documentation

### Authentication Endpoints
- `POST /api/auth/register-tenant` - Register new tenant
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout

### Tenant Management
- `GET /api/tenants` - List all tenants (super_admin only)
- `GET /api/tenants/:tenantId` - Get tenant details
- `PUT /api/tenants/:tenantId` - Update tenant

### User Management
- `POST /api/tenants/:tenantId/users` - Add user to tenant
- `GET /api/tenants/:tenantId/users` - List tenant users
- `PUT /api/users/:userId` - Update user
- `DELETE /api/users/:userId` - Delete user

### Project Management
- `POST /api/projects` - Create project
- `GET /api/projects` - List projects
- `PUT /api/projects/:projectId` - Update project
- `DELETE /api/projects/:projectId` - Delete project

### Task Management
- `POST /api/projects/:projectId/tasks` - Create task
- `GET /api/projects/:projectId/tasks` - List project tasks
- `PATCH /api/tasks/:taskId/status` - Update task status
- `PUT /api/tasks/:taskId` - Update task

### System
- `GET /api/health` - Health check endpoint

## 📁 Project Structure

```
.
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   └── utils/
│   ├── migrations/
│   ├── seeds/
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   └── App.jsx
│   ├── Dockerfile
│   └── package.json
├── docs/
│   ├── research.md
│   ├── PRD.md
│   ├── architecture.md
│   └── technical-spec.md
├── docker-compose.yml
└── README.md
```

## 🔒 Security Features

- Password hashing with bcrypt
- JWT-based stateless authentication
- Role-based authorization
- Data isolation at database level
- Audit logging for all critical actions
- CORS protection

## 🗄️ Database Schema

### Core Tables
- `tenants` - Organization information
- `users` - User accounts
- `projects` - Project records
- `tasks` - Task records
- `audit_logs` - Audit trail

## 🌐 Frontend Pages

1. **Registration** (`/register`) - Tenant registration
2. **Login** (`/login`) - User authentication
3. **Dashboard** (`/dashboard`) - Overview and statistics
4. **Projects** (`/projects`) - Project management
5. **Project Details** (`/projects/:id`) - Task management
6. **Users** (`/users`) - User management (admin only)

## 🐳 Docker Services

### Database Service
- **Name**: `database`
- **Port**: 5432:5432
- **Image**: postgres:15-alpine

### Backend Service
- **Name**: `backend`
- **Port**: 5000:5000
- **Dependencies**: database

### Frontend Service
- **Name**: `frontend`
- **Port**: 3000:3000
- **Dependencies**: backend

## 📊 Environment Variables

All environment variables are configured in `docker-compose.yml`:

- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`
- `JWT_SECRET`, `JWT_EXPIRES_IN`
- `PORT`, `NODE_ENV`
- `FRONTEND_URL`, `BACKEND_URL`

## 🧪 Testing

Access the application at http://localhost:3000 and:

1. Register a new tenant
2. Login with tenant admin credentials
3. Create projects and tasks
4. Add team members
5. Test role-based permissions

## 📖 Documentation

Detailed documentation available in `/docs`:
- `research.md` - Multi-tenancy analysis and technology choices
- `PRD.md` - Product requirements and user personas
- `architecture.md` - System architecture and database design
- `technical-spec.md` - Technical specifications and setup guide

## 🛠️ Development

### Local Development (without Docker)

See `docs/technical-spec.md` for detailed setup instructions.

### Database Migrations

Migrations run automatically on container startup. Manual execution:

```bash
docker exec -it backend npm run migrate
```

### Seed Data

Seed data loads automatically on first startup.

## 📝 License

This project is created as part of the Global Placement Program (GPP) task.

## 👥 Author

Veerababu Palepu

## 🎓 Learning Outcomes

- Multi-tenancy architecture patterns
- Secure authentication and authorization
- Scalable database design with proper isolation
- RESTful API development
- Responsive frontend applications
- Docker containerization and orchestration
