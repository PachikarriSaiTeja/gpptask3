# API Documentation
# Multi-Tenant SaaS Platform

Base URL: `http://localhost:5000`

## Authentication

All protected endpoints require JWT token in Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

---

## 1. Authentication Endpoints

### 1.1 Register Tenant
**Endpoint:** `POST /api/auth/register-tenant`  
**Authentication:** None (Public)

**Request Body:**
```json
{
  "tenantName": "Test Company Alpha",
  "subdomain": "testalpha",
  "adminEmail": "admin@testalpha.com",
  "adminPassword": "TestPass@123",
  "adminFullName": "Alpha Admin"
}
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "Tenant registered successfully",
  "data": {
    "tenantId": "uuid",
    "subdomain": "testalpha",
    "adminUser": {
      "id": "uuid",
      "email": "admin@testalpha.com",
      "fullName": "Alpha Admin",
      "role": "tenant_admin"
    }
  }
}
```

---

### 1.2 User Login
**Endpoint:** `POST /api/auth/login`  
**Authentication:** None (Public)

**Request Body:**
```json
{
  "email": "admin@demo.com",
  "password": "Demo@123",
  "tenantSubdomain": "demo"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "uuid",
      "email": "admin@demo.com",
      "fullName": "Demo Admin",
      "role": "tenant_admin",
      "tenantId": "uuid"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": 86400
  }
}
```

---

### 1.3 Get Current User
**Endpoint:** `GET /api/auth/me`  
**Authentication:** Required

**Success Response (200):**
```json
{
  "success": true,
  "message": "User retrieved successfully",
  "data": {
    "id": "uuid",
    "email": "admin@demo.com",
    "fullName": "Demo Admin",
    "role": "tenant_admin",
    "isActive": true,
    "tenant": {
      "id": "uuid",
      "name": "Demo Company",
      "subdomain": "demo",
      "subscriptionPlan": "pro",
      "maxUsers": 25,
      "maxProjects": 15
    }
  }
}
```

---

### 1.4 Logout
**Endpoint:** `POST /api/auth/logout`  
**Authentication:** Required

**Success Response (200):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

## 2. Testing with cURL

### Register a New Tenant
```bash
curl -X POST http://localhost:5000/api/auth/register-tenant \
  -H "Content-Type: application/json" \
  -d '{
    "tenantName": "My Company",
    "subdomain": "mycompany",
    "adminEmail": "admin@mycompany.com",
    "adminPassword": "MyPass@123",
    "adminFullName": "John Admin"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@demo.com",
    "password": "Demo@123",
    "tenantSubdomain": "demo"
  }'
```

### Get Current User (with token)
```bash
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Health Check
```bash
curl http://localhost:5000/api/health
```

---

## 3. Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Validation error",
  "errors": [
    "Password must be at least 8 characters long",
    "Password must contain at least one uppercase letter"
  ]
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "No token provided. Please log in."
}
```

### 403 Forbidden
```json
{
  "success": false,
  "message": "Insufficient permissions"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Tenant not found"
}
```

### 409 Conflict
```json
{
  "success": false,
  "message": "Subdomain already exists"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Internal server error"
}
```

---

## 4. Default Test Accounts

### Super Admin
- **Email:** superadmin@system.com
- **Password:** Admin@123
- **Note:** Can access all tenants

### Demo Tenant Admin
- **Email:** admin@demo.com
- **Password:** Demo@123
- **Subdomain:** demo
- **Plan:** Pro (25 users, 15 projects)

### Demo Users
- **User 1:** user1@demo.com / User@123
- **User 2:** user2@demo.com / User@123
- **Subdomain:** demo

---

## 5. Postman Collection

You can import this as a Postman collection:

1. Create a new collection named "Multi-Tenant SaaS API"
2. Add environment variable `baseUrl` = `http://localhost:5000`
3. Add environment variable `token` (will be set after login)
4. Create requests for each endpoint above

---

## 6. Rate Limiting

Currently no rate limiting is implemented. In production, consider:
- 100 requests per 15 minutes for authentication endpoints
- 1000 requests per hour for other endpoints

---

## 7. Pagination

List endpoints support pagination with query parameters:
- `page`: Page number (default: 1)
- `limit`: Items per page (default: varies by endpoint)

Example:
```
GET /api/projects?page=2&limit=20
```

---

## 8. Filtering & Search

List endpoints support filtering and search:
- `status`: Filter by status
- `search`: Search by name/title
- `assignedTo`: Filter by assigned user (tasks)

Example:
```
GET /api/projects?status=active&search=website
```

---

**For complete API documentation of all 19 endpoints, see `docs/architecture.md`**
