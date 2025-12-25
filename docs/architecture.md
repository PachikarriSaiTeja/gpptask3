# Architecture Document
# Multi-Tenant SaaS Platform - Project & Task Management System

## Document Information

**Version**: 1.0  
**Date**: December 2025  
**Author**: Veerababu Palepu  
**Status**: Final

---

## 1. System Architecture Overview

This document describes the technical architecture of the Multi-Tenant SaaS Platform, including system components, data flow, database design, and API structure.

### 1.1 High-Level Architecture

The system follows a three-tier architecture pattern:

1. **Presentation Layer**: React-based frontend application
2. **Application Layer**: Node.js/Express.js REST API backend
3. **Data Layer**: PostgreSQL relational database

All components are containerized using Docker for consistency and portability.

### 1.2 System Architecture Diagram

![System Architecture](images/system-architecture.png)

#### Component Description

**Client Browser**
- User interface accessed through modern web browsers
- Responsive design supporting desktop, tablet, and mobile devices
- Communicates with backend via HTTP/HTTPS
- Stores JWT token for authentication

**Frontend Service (React)**
- **Port**: 3000
- **Technology**: React 18+
- **Responsibilities**:
  - Render user interface
  - Handle user interactions
  - Manage client-side state
  - Make API calls to backend
  - Store and send JWT tokens
- **Key Features**:
  - Component-based architecture
  - React Router for navigation
  - Axios for HTTP requests
  - Protected routes with authentication

**Backend Service (Node.js/Express.js)**
- **Port**: 5000
- **Technology**: Node.js 18+ with Express.js
- **Responsibilities**:
  - Process API requests
  - Authenticate and authorize users
  - Enforce business logic
  - Validate input data
  - Query database
  - Generate JWT tokens
  - Log audit trail
- **Key Features**:
  - RESTful API design
  - JWT-based authentication
  - Role-based authorization middleware
  - Tenant isolation middleware
  - Error handling middleware
  - CORS configuration

**Database Service (PostgreSQL)**
- **Port**: 5432
- **Technology**: PostgreSQL 15
- **Responsibilities**:
  - Store all application data
  - Enforce data integrity constraints
  - Provide transaction support
  - Execute queries efficiently
- **Key Features**:
  - ACID compliance
  - Foreign key constraints
  - Unique constraints
  - Indexes for performance
  - Cascade delete rules

### 1.3 Authentication Flow

**Login Process**:
1. User enters email, password, and tenant subdomain
2. Frontend sends POST request to `/api/auth/login`
3. Backend validates tenant exists and is active
4. Backend verifies user credentials (bcrypt compare)
5. Backend generates JWT token with payload: `{userId, tenantId, role}`
6. Backend returns token to frontend
7. Frontend stores token in localStorage
8. Frontend includes token in Authorization header for subsequent requests

**Authenticated Request Process**:
1. Frontend sends request with `Authorization: Bearer <token>` header
2. Backend authentication middleware validates token
3. Middleware extracts user information from token payload
4. Middleware attaches user data to request object
5. Authorization middleware checks user role and permissions
6. Tenant isolation middleware filters data by tenant_id
7. Controller processes request and returns response

### 1.4 Data Flow

**Typical Request Flow**:
```
Client → Frontend → Backend API → Database
                                     ↓
Client ← Frontend ← Backend API ← Database
```

**Example: Create Project**:
1. User fills project creation form
2. Frontend validates input client-side
3. Frontend sends POST `/api/projects` with JWT token
4. Backend authentication middleware validates token
5. Backend extracts tenant_id from token
6. Backend checks project count vs. max_projects limit
7. Backend validates input data
8. Backend inserts project record with tenant_id
9. Backend logs action in audit_logs
10. Backend returns created project data
11. Frontend updates UI with new project

---

## 2. Database Architecture

### 2.1 Database Schema Design

The database uses a shared schema approach with tenant_id-based isolation. All tenant-specific data includes a tenant_id column for filtering.

### 2.2 Entity Relationship Diagram (ERD)

![Database ERD](images/database-erd.png)

### 2.3 Table Specifications

#### Table 1: tenants

**Purpose**: Store organization/tenant information

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique tenant identifier |
| name | VARCHAR(255) | NOT NULL | Organization name |
| subdomain | VARCHAR(100) | UNIQUE, NOT NULL | Unique subdomain for tenant |
| status | ENUM | NOT NULL, DEFAULT 'active' | Tenant status: active, suspended, trial |
| subscription_plan | ENUM | NOT NULL, DEFAULT 'free' | Plan: free, pro, enterprise |
| max_users | INTEGER | NOT NULL | Maximum users allowed |
| max_projects | INTEGER | NOT NULL | Maximum projects allowed |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation timestamp |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update timestamp |

**Indexes**:
- PRIMARY KEY on id
- UNIQUE INDEX on subdomain
- INDEX on status

**Default Values by Plan**:
- Free: max_users=5, max_projects=3
- Pro: max_users=25, max_projects=15
- Enterprise: max_users=100, max_projects=50

---

#### Table 2: users

**Purpose**: Store user accounts with tenant association

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique user identifier |
| tenant_id | UUID | FOREIGN KEY, NULLABLE | Reference to tenants.id (NULL for super_admin) |
| email | VARCHAR(255) | NOT NULL | User email address |
| password_hash | VARCHAR(255) | NOT NULL | Bcrypt hashed password |
| full_name | VARCHAR(255) | NOT NULL | User's full name |
| role | ENUM | NOT NULL | Role: super_admin, tenant_admin, user |
| is_active | BOOLEAN | DEFAULT true | Account active status |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation timestamp |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update timestamp |

**Constraints**:
- UNIQUE (tenant_id, email) - Email unique per tenant
- FOREIGN KEY tenant_id REFERENCES tenants(id) ON DELETE CASCADE

**Indexes**:
- PRIMARY KEY on id
- UNIQUE INDEX on (tenant_id, email)
- INDEX on tenant_id
- INDEX on role

**Special Cases**:
- Super admin users have tenant_id = NULL
- Email can exist in multiple tenants but only once per tenant

---

#### Table 3: projects

**Purpose**: Store projects for each tenant

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique project identifier |
| tenant_id | UUID | FOREIGN KEY, NOT NULL | Reference to tenants.id |
| name | VARCHAR(255) | NOT NULL | Project name |
| description | TEXT | NULLABLE | Project description |
| status | ENUM | NOT NULL, DEFAULT 'active' | Status: active, archived, completed |
| created_by | UUID | FOREIGN KEY, NOT NULL | Reference to users.id |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation timestamp |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update timestamp |

**Constraints**:
- FOREIGN KEY tenant_id REFERENCES tenants(id) ON DELETE CASCADE
- FOREIGN KEY created_by REFERENCES users(id) ON DELETE SET NULL

**Indexes**:
- PRIMARY KEY on id
- INDEX on tenant_id
- INDEX on created_by
- INDEX on status

---

#### Table 4: tasks

**Purpose**: Store tasks within projects

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique task identifier |
| project_id | UUID | FOREIGN KEY, NOT NULL | Reference to projects.id |
| tenant_id | UUID | FOREIGN KEY, NOT NULL | Reference to tenants.id |
| title | VARCHAR(255) | NOT NULL | Task title |
| description | TEXT | NULLABLE | Task description |
| status | ENUM | NOT NULL, DEFAULT 'todo' | Status: todo, in_progress, completed |
| priority | ENUM | NOT NULL, DEFAULT 'medium' | Priority: low, medium, high |
| assigned_to | UUID | FOREIGN KEY, NULLABLE | Reference to users.id |
| due_date | DATE | NULLABLE | Task due date |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation timestamp |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update timestamp |

**Constraints**:
- FOREIGN KEY project_id REFERENCES projects(id) ON DELETE CASCADE
- FOREIGN KEY tenant_id REFERENCES tenants(id) ON DELETE CASCADE
- FOREIGN KEY assigned_to REFERENCES users(id) ON DELETE SET NULL

**Indexes**:
- PRIMARY KEY on id
- INDEX on (tenant_id, project_id)
- INDEX on assigned_to
- INDEX on status
- INDEX on priority
- INDEX on due_date

---

#### Table 5: audit_logs

**Purpose**: Track all important actions for security audit

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique log identifier |
| tenant_id | UUID | FOREIGN KEY, NULLABLE | Reference to tenants.id |
| user_id | UUID | FOREIGN KEY, NULLABLE | Reference to users.id |
| action | VARCHAR(100) | NOT NULL | Action performed (e.g., CREATE_USER) |
| entity_type | VARCHAR(50) | NULLABLE | Entity type (user, project, task) |
| entity_id | UUID | NULLABLE | ID of affected entity |
| ip_address | VARCHAR(45) | NULLABLE | User's IP address |
| created_at | TIMESTAMP | DEFAULT NOW() | Action timestamp |

**Constraints**:
- FOREIGN KEY tenant_id REFERENCES tenants(id) ON DELETE CASCADE
- FOREIGN KEY user_id REFERENCES users(id) ON DELETE SET NULL

**Indexes**:
- PRIMARY KEY on id
- INDEX on tenant_id
- INDEX on user_id
- INDEX on action
- INDEX on created_at

**Notes**:
- Append-only table (no updates or deletes)
- Used for compliance and security monitoring
- Super admin actions may have tenant_id = NULL

---

### 2.4 Data Isolation Strategy

**Tenant Isolation**:
- Every tenant-specific table includes `tenant_id` column
- All queries automatically filtered by `tenant_id` (except super_admin)
- Foreign key constraints include `tenant_id` where applicable
- Indexes on `tenant_id` ensure query performance

**Referential Integrity**:
- Foreign keys enforce relationships
- CASCADE delete for parent-child relationships
- SET NULL for optional references (assigned_to, created_by)
- Prevents orphaned records

**Query Examples**:
```sql
-- Get projects for a tenant
SELECT * FROM projects WHERE tenant_id = $1;

-- Get tasks for a project (with tenant check)
SELECT * FROM tasks 
WHERE project_id = $1 AND tenant_id = $2;

-- Get users in a tenant
SELECT * FROM users WHERE tenant_id = $1;
```

---

## 3. API Architecture

### 3.1 API Design Principles

- **RESTful**: Follow REST conventions for resource naming and HTTP methods
- **Stateless**: JWT-based authentication, no server-side sessions
- **Consistent**: Uniform response format across all endpoints
- **Secure**: Authentication and authorization on all protected routes
- **Documented**: Clear endpoint documentation with examples

### 3.2 API Response Format

**Success Response**:
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { /* response data */ }
}
```

**Error Response**:
```json
{
  "success": false,
  "message": "Error description",
  "errors": [ /* validation errors if applicable */ ]
}
```

### 3.3 HTTP Status Codes

- **200 OK**: Successful GET, PUT, PATCH, DELETE
- **201 Created**: Successful POST (resource created)
- **400 Bad Request**: Validation error or malformed request
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Insufficient permissions
- **404 Not Found**: Resource not found
- **409 Conflict**: Duplicate resource (e.g., email already exists)
- **500 Internal Server Error**: Server error

### 3.4 API Endpoint List

#### Authentication Module

| Method | Endpoint | Auth Required | Role Required | Description |
|--------|----------|---------------|---------------|-------------|
| POST | /api/auth/register-tenant | No | None | Register new tenant |
| POST | /api/auth/login | No | None | User login |
| GET | /api/auth/me | Yes | Any | Get current user |
| POST | /api/auth/logout | Yes | Any | Logout user |

#### Tenant Management Module

| Method | Endpoint | Auth Required | Role Required | Description |
|--------|----------|---------------|---------------|-------------|
| GET | /api/tenants | Yes | super_admin | List all tenants |
| GET | /api/tenants/:tenantId | Yes | Same tenant or super_admin | Get tenant details |
| PUT | /api/tenants/:tenantId | Yes | tenant_admin or super_admin | Update tenant |

#### User Management Module

| Method | Endpoint | Auth Required | Role Required | Description |
|--------|----------|---------------|---------------|-------------|
| POST | /api/tenants/:tenantId/users | Yes | tenant_admin | Add user to tenant |
| GET | /api/tenants/:tenantId/users | Yes | Same tenant | List tenant users |
| PUT | /api/users/:userId | Yes | tenant_admin or self | Update user |
| DELETE | /api/users/:userId | Yes | tenant_admin | Delete user |

#### Project Management Module

| Method | Endpoint | Auth Required | Role Required | Description |
|--------|----------|---------------|---------------|-------------|
| POST | /api/projects | Yes | Any | Create project |
| GET | /api/projects | Yes | Any | List projects |
| PUT | /api/projects/:projectId | Yes | Creator or tenant_admin | Update project |
| DELETE | /api/projects/:projectId | Yes | Creator or tenant_admin | Delete project |

#### Task Management Module

| Method | Endpoint | Auth Required | Role Required | Description |
|--------|----------|---------------|---------------|-------------|
| POST | /api/projects/:projectId/tasks | Yes | Any | Create task |
| GET | /api/projects/:projectId/tasks | Yes | Any | List project tasks |
| PATCH | /api/tasks/:taskId/status | Yes | Any | Update task status |
| PUT | /api/tasks/:taskId | Yes | Any | Update task |

#### System Module

| Method | Endpoint | Auth Required | Role Required | Description |
|--------|----------|---------------|---------------|-------------|
| GET | /api/health | No | None | Health check |

**Total Endpoints**: 19

---

## 4. Security Architecture

### 4.1 Authentication Layer

**JWT Token Structure**:
```json
{
  "userId": "uuid",
  "tenantId": "uuid",
  "role": "tenant_admin",
  "iat": 1703500000,
  "exp": 1703586400
}
```

**Token Lifecycle**:
1. Generated on successful login
2. Stored client-side (localStorage)
3. Sent in Authorization header: `Bearer <token>`
4. Validated on every protected route
5. Expires after 24 hours
6. Cleared on logout

### 4.2 Authorization Layer

**Middleware Stack**:
```
Request → Authentication Middleware → Authorization Middleware → Tenant Filter → Controller
```

**Authentication Middleware**:
- Extracts token from Authorization header
- Verifies token signature and expiry
- Decodes token payload
- Attaches user data to request object
- Returns 401 if token invalid/missing

**Authorization Middleware**:
- Checks user role against required roles
- Returns 403 if insufficient permissions
- Allows request to proceed if authorized

**Tenant Filter Middleware**:
- Extracts tenant_id from token
- Attaches to request object
- Automatically filters database queries
- Super admin bypasses filtering

### 4.3 Data Security

**Password Security**:
- Bcrypt hashing with salt rounds: 10
- Never store plain text passwords
- Never return password_hash in API responses

**Input Validation**:
- Validate all user inputs
- Sanitize to prevent SQL injection
- Escape to prevent XSS
- Use validation libraries (express-validator)

**Database Security**:
- Parameterized queries only
- Connection pooling
- Encrypted connections (SSL/TLS)
- Principle of least privilege

---

## 5. Deployment Architecture

### 5.1 Docker Architecture

**Three Containers**:
1. **database**: PostgreSQL 15
2. **backend**: Node.js application
3. **frontend**: React application (served by nginx)

**Container Communication**:
- Frontend → Backend: HTTP on port 5000
- Backend → Database: PostgreSQL protocol on port 5432
- External → Frontend: HTTP on port 3000

**Docker Network**:
- All containers on same Docker network
- Service discovery by container name
- Isolated from host network

### 5.2 Environment Configuration

**Environment Variables**:
- Database credentials
- JWT secret
- Port configurations
- CORS settings
- Node environment (development/production)

**Configuration Management**:
- Environment variables in docker-compose.yml
- No secrets in source code
- Different configs for dev/prod

### 5.3 Scaling Strategy

**Horizontal Scaling**:
- Stateless backend enables multiple instances
- Load balancer distributes traffic
- Database connection pooling

**Vertical Scaling**:
- Increase container resources (CPU, memory)
- Database optimization (indexes, query tuning)

**Future Enhancements**:
- Read replicas for database
- Redis caching layer
- CDN for static assets
- Kubernetes orchestration

---

## 6. Monitoring & Observability

### 6.1 Health Checks

**Health Check Endpoint**: `GET /api/health`

**Response**:
```json
{
  "status": "healthy",
  "database": "connected",
  "timestamp": "2024-12-25T10:00:00Z"
}
```

**Usage**:
- Docker health checks
- Load balancer health checks
- Monitoring systems
- Uptime monitoring

### 6.2 Logging

**Application Logs**:
- Request/response logging
- Error logging with stack traces
- Performance metrics

**Audit Logs**:
- User actions in database
- Security events
- Compliance tracking

### 6.3 Metrics

**Key Metrics**:
- API response times
- Error rates
- Active users
- Database query performance
- Resource utilization

---

## 7. Technology Stack Summary

| Layer | Technology | Version | Purpose |
|-------|------------|---------|---------|
| Frontend | React | 18+ | User interface |
| Frontend Router | React Router | 6+ | Navigation |
| HTTP Client | Axios | 1+ | API calls |
| Backend | Node.js | 18+ | Runtime |
| Backend Framework | Express.js | 4+ | Web framework |
| Authentication | jsonwebtoken | 9+ | JWT handling |
| Password Hashing | bcrypt | 5+ | Password security |
| Database | PostgreSQL | 15 | Data storage |
| Database Driver | pg | 8+ | PostgreSQL client |
| Containerization | Docker | 24+ | Deployment |
| Orchestration | Docker Compose | 2+ | Multi-container |

---

## 8. Conclusion

This architecture provides a solid foundation for a scalable, secure, and maintainable multi-tenant SaaS platform. The design emphasizes:

- **Security**: Multi-layered security with authentication, authorization, and data isolation
- **Scalability**: Stateless design enables horizontal scaling
- **Maintainability**: Clean separation of concerns and modular architecture
- **Performance**: Optimized database queries and efficient data access patterns
- **Reliability**: ACID transactions and data integrity constraints

The architecture supports current requirements while providing flexibility for future enhancements and growth.

---

**End of Document**
