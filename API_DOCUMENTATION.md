# 📡 API Documentation

Complete REST API documentation for the AI Code Generator platform.

---

## 🌐 Base URL

**Development:**
```
http://localhost:3001
```

**Production:**
```
https://your-api-domain.com/api
```

---

## 📋 Table of Contents

1. [Authentication](#authentication)
2. [Users](#users)
3. [Projects](#projects)
4. [History](#history)
5. [Notifications](#notifications)
6. [Templates](#templates)
7. [Settings](#settings)
8. [Activity Logs](#activity-logs)
9. [Error Handling](#error-handling)

---

## 🔐 Authentication

### Login User

**POST** `/users?username={username}&email={email}`

**Request Body:**
```json
{
  "identifier": "johndeveloper",
  "password": "password123",
  "rememberMe": true
}
```

**Response:** `200 OK`
```json
{
  "id": "user_1",
  "fullName": "John Developer",
  "username": "johndeveloper",
  "email": "john@example.com",
  "mobile": "+1-555-0101",
  "role": "user",
  "avatar": null,
  "joinedAt": "2025-01-15T10:00:00Z",
  "isActive": true,
  "preferences": {
    "theme": "dark",
    "language": "en"
  }
}
```

### Login Admin

**GET** `/admins?username={username}`

**Response:** `200 OK`
```json
{
  "id": "admin_1",
  "fullName": "Super Admin",
  "username": "admin",
  "email": "admin@aicodegenapp.com",
  "role": "superadmin",
  "permissions": ["read", "write", "delete", "manage_users"],
  "isActive": true
}
```

### Register User

**POST** `/users`

**Request Body:**
```json
{
  "fullName": "John Doe",
  "username": "johnnew",
  "email": "john@example.com",
  "mobile": "+1-555-0100",
  "companyName": "TechCorp",
  "role": "user",
  "password": "hashed_password",
  "avatar": null,
  "acceptTerms": true
}
```

**Response:** `201 Created`
```json
{
  "id": "user_new",
  "fullName": "John Doe",
  "username": "johnnew",
  "email": "john@example.com",
  "joinedAt": "2026-07-12T10:00:00Z",
  "isActive": true
}
```

---

## 👥 Users

### Get All Users

**GET** `/users`

**Query Parameters:**
- `_page` - Page number (default: 1)
- `_limit` - Items per page (default: 10)
- `_sort` - Sort field
- `_order` - Sort order (asc/desc)
- `username` - Filter by username
- `email` - Filter by email
- `isActive` - Filter by active status

**Response:** `200 OK`
```json
[
  {
    "id": "user_1",
    "fullName": "John Developer",
    "username": "johndeveloper",
    "email": "john@example.com",
    "mobile": "+1-555-0101",
    "role": "user",
    "avatar": null,
    "isActive": true,
    "joinedAt": "2025-01-15T10:00:00Z"
  }
]
```

### Get User by ID

**GET** `/users/{id}`

**Response:** `200 OK`
```json
{
  "id": "user_1",
  "fullName": "John Developer",
  "username": "johndeveloper",
  "email": "john@example.com",
  "mobile": "+1-555-0101",
  "companyName": "TechCorp Inc.",
  "role": "user",
  "password": "hashed_password_123",
  "avatar": null,
  "bio": "Full-stack developer",
  "website": "https://johndeveloper.com",
  "location": "San Francisco, CA",
  "joinedAt": "2025-01-15T10:00:00Z",
  "lastLoginAt": "2026-07-10T09:30:00Z",
  "isActive": true,
  "isSuspended": false,
  "loginAttempts": 0,
  "preferences": {
    "theme": "dark",
    "language": "en",
    "notifications": true,
    "emailNotifications": true
  }
}
```

### Update User

**PATCH** `/users/{id}`

**Request Body:**
```json
{
  "fullName": "John Updated",
  "bio": "Updated bio",
  "avatar": "base64_string_or_url"
}
```

**Response:** `200 OK`
```json
{
  "id": "user_1",
  "fullName": "John Updated",
  "bio": "Updated bio",
  "avatar": "base64_string_or_url"
}
```

### Delete User

**DELETE** `/users/{id}`

**Response:** `204 No Content`

---

## 📁 Projects

### Get All Projects

**GET** `/projects`

**Query Parameters:**
- `userId` - Filter by user ID
- `status` - Filter by status (generating, completed, failed, draft)
- `isFavorite` - Filter favorites
- `_sort` - Sort field (createdAt, updatedAt, title)
- `_order` - Sort order
- `q` - Search query

**Response:** `200 OK`
```json
[
  {
    "id": "proj_1",
    "userId": "user_1",
    "title": "E-Commerce Platform",
    "description": "Full-stack e-commerce",
    "prompt": "Build a full-stack e-commerce website",
    "status": "completed",
    "stack": ["React", "Node.js", "MongoDB"],
    "files": [
      {
        "id": "file_1",
        "name": "App.tsx",
        "path": "src/App.tsx",
        "language": "typescriptreact",
        "content": "// code here",
        "size": 180,
        "type": "component"
      }
    ],
    "tags": ["ecommerce", "fullstack"],
    "isFavorite": true,
    "isPublic": false,
    "createdAt": "2026-06-01T10:00:00Z",
    "updatedAt": "2026-06-01T10:30:00Z",
    "downloadCount": 3,
    "views": 15
  }
]
```

### Get Project by ID

**GET** `/projects/{id}`

**Response:** `200 OK`

### Create Project

**POST** `/projects`

**Request Body:**
```json
{
  "userId": "user_1",
  "title": "My New Project",
  "description": "Project description",
  "prompt": "Build a todo app",
  "status": "generating",
  "stack": ["React", "TypeScript"],
  "files": [],
  "tags": ["todo", "react"],
  "isFavorite": false,
  "isPublic": false,
  "downloadCount": 0,
  "views": 0
}
```

**Response:** `201 Created`

### Update Project

**PATCH** `/projects/{id}`

**Request Body:**
```json
{
  "title": "Updated Title",
  "isFavorite": true,
  "status": "completed"
}
```

**Response:** `200 OK`

### Delete Project

**DELETE** `/projects/{id}`

**Response:** `204 No Content`

---

## 📜 History

### Get Generation History

**GET** `/history`

**Query Parameters:**
- `userId` - Filter by user
- `status` - Filter by status
- `_sort` - Sort field
- `_order` - Sort order

**Response:** `200 OK`
```json
[
  {
    "id": "hist_1",
    "userId": "user_1",
    "prompt": "Build an e-commerce website",
    "projectId": "proj_1",
    "projectTitle": "E-Commerce Platform",
    "generatedAt": "2026-06-01T10:00:00Z",
    "status": "success",
    "tokensUsed": 2450,
    "responseTime": 4200
  }
]
```

### Create History Entry

**POST** `/history`

**Request Body:**
```json
{
  "userId": "user_1",
  "prompt": "Build a todo app",
  "projectId": "proj_2",
  "projectTitle": "Todo App",
  "generatedAt": "2026-07-12T10:00:00Z",
  "status": "success",
  "tokensUsed": 1200,
  "responseTime": 2800
}
```

**Response:** `201 Created`

---

## 🔔 Notifications

### Get User Notifications

**GET** `/notifications?userId={userId}`

**Query Parameters:**
- `userId` - Required
- `isRead` - Filter by read status
- `type` - Filter by type
- `_sort` - Sort field
- `_order` - Sort order

**Response:** `200 OK`
```json
[
  {
    "id": "notif_1",
    "userId": "user_1",
    "title": "Project Generated Successfully",
    "message": "Your E-Commerce Platform is ready",
    "type": "success",
    "isRead": false,
    "createdAt": "2026-06-01T10:30:00Z",
    "link": "/dashboard/projects/proj_1"
  }
]
```

### Mark as Read

**PATCH** `/notifications/{id}`

**Request Body:**
```json
{
  "isRead": true
}
```

**Response:** `200 OK`

### Create Notification

**POST** `/notifications`

**Request Body:**
```json
{
  "userId": "user_1",
  "title": "New Feature Available",
  "message": "Check out the new templates",
  "type": "info",
  "isRead": false,
  "createdAt": "2026-07-12T10:00:00Z",
  "link": "/dashboard/templates"
}
```

**Response:** `201 Created`

---

## 📋 Templates

### Get All Templates

**GET** `/templates`

**Query Parameters:**
- `category` - Filter by category
- `isPopular` - Filter popular templates
- `_sort` - Sort field (usageCount, createdAt)
- `q` - Search query

**Response:** `200 OK`
```json
[
  {
    "id": "tmpl_1",
    "title": "E-Commerce Platform",
    "description": "Full-stack e-commerce",
    "category": "E-Commerce",
    "prompt": "Build a complete e-commerce website...",
    "stack": ["React", "Node.js", "MongoDB"],
    "thumbnail": null,
    "isPopular": true,
    "usageCount": 1247,
    "createdAt": "2025-01-01T00:00:00Z",
    "tags": ["ecommerce", "fullstack", "popular"]
  }
]
```

### Get Template by ID

**GET** `/templates/{id}`

**Response:** `200 OK`

### Increment Usage Count

**PATCH** `/templates/{id}`

**Request Body:**
```json
{
  "usageCount": 1248
}
```

**Response:** `200 OK`

---

## ⚙️ Settings

### Get App Settings

**GET** `/settings`

**Response:** `200 OK`
```json
[
  {
    "id": "settings_1",
    "siteName": "AI Code Generator",
    "siteDescription": "Generate production-ready applications",
    "maxProjects": 50,
    "maxFileSize": 5242880,
    "allowRegistration": true,
    "maintenanceMode": false,
    "defaultTheme": "dark",
    "aiModel": "gpt-4o",
    "maxTokensPerRequest": 8000
  }
]
```

### Update Settings

**PATCH** `/settings/{id}`

**Request Body:**
```json
{
  "maxProjects": 100,
  "maintenanceMode": false
}
```

**Response:** `200 OK`

---

## 📊 Activity Logs

### Get Activity Logs

**GET** `/activityLogs`

**Query Parameters:**
- `userId` - Filter by user
- `action` - Filter by action type
- `_sort` - Sort field
- `_order` - Sort order
- `_limit` - Limit results

**Response:** `200 OK`
```json
[
  {
    "id": "log_1",
    "userId": "user_1",
    "action": "PROJECT_GENERATED",
    "description": "Generated project: E-Commerce Platform",
    "ip": "192.168.1.1",
    "userAgent": "Mozilla/5.0",
    "createdAt": "2026-06-01T10:00:00Z",
    "metadata": {
      "projectId": "proj_1"
    }
  }
]
```

### Create Activity Log

**POST** `/activityLogs`

**Request Body:**
```json
{
  "userId": "user_1",
  "action": "USER_LOGIN",
  "description": "User logged in successfully",
  "ip": "192.168.1.1",
  "userAgent": "Mozilla/5.0",
  "createdAt": "2026-07-12T10:00:00Z",
  "metadata": {}
}
```

**Response:** `201 Created`

---

## ⭐ Favorite Projects

### Get User Favorites

**GET** `/favoriteProjects?userId={userId}`

**Response:** `200 OK`
```json
[
  {
    "id": "fav_1",
    "userId": "user_1",
    "projectId": "proj_1",
    "addedAt": "2026-06-01T10:30:00Z"
  }
]
```

### Add to Favorites

**POST** `/favoriteProjects`

**Request Body:**
```json
{
  "userId": "user_1",
  "projectId": "proj_2",
  "addedAt": "2026-07-12T10:00:00Z"
}
```

**Response:** `201 Created`

### Remove from Favorites

**DELETE** `/favoriteProjects/{id}`

**Response:** `204 No Content`

---

## 🔑 User Sessions

### Get Active Sessions

**GET** `/userSessions?userId={userId}&isActive=true`

**Response:** `200 OK`
```json
[
  {
    "id": "sess_1",
    "userId": "user_1",
    "token": "session_token_abc123",
    "createdAt": "2026-07-10T09:30:00Z",
    "expiresAt": "2026-07-17T09:30:00Z",
    "ip": "192.168.1.1",
    "userAgent": "Mozilla/5.0",
    "isActive": true
  }
]
```

### Create Session

**POST** `/userSessions`

**Request Body:**
```json
{
  "userId": "user_1",
  "token": "session_token_xyz789",
  "createdAt": "2026-07-12T10:00:00Z",
  "expiresAt": "2026-07-19T10:00:00Z",
  "ip": "192.168.1.1",
  "userAgent": "Mozilla/5.0",
  "isActive": true
}
```

**Response:** `201 Created`

### Invalidate Session

**PATCH** `/userSessions/{id}`

**Request Body:**
```json
{
  "isActive": false
}
```

**Response:** `200 OK`

---

## ❌ Error Handling

### Error Response Format

All errors follow this structure:

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable error message",
    "details": {}
  }
}
```

### HTTP Status Codes

| Code | Description |
|------|-------------|
| `200` | Success |
| `201` | Created |
| `204` | No Content (Delete success) |
| `400` | Bad Request |
| `401` | Unauthorized |
| `403` | Forbidden |
| `404` | Not Found |
| `409` | Conflict (e.g., duplicate username) |
| `422` | Unprocessable Entity (validation error) |
| `500` | Internal Server Error |

### Common Error Codes

```json
// Unauthorized
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Invalid credentials"
  }
}

// Validation Error
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": {
      "email": "Email is required",
      "password": "Password must be at least 8 characters"
    }
  }
}

// Not Found
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Resource not found"
  }
}

// Duplicate Entry
{
  "error": {
    "code": "DUPLICATE_ENTRY",
    "message": "Username already exists"
  }
}
```

---

## 🔍 Query Parameters

### Pagination

```
GET /projects?_page=2&_limit=10
```

### Sorting

```
GET /projects?_sort=createdAt&_order=desc
```

### Filtering

```
GET /projects?userId=user_1&status=completed
```

### Full-text Search

```
GET /projects?q=ecommerce
```

### Multiple Filters

```
GET /projects?userId=user_1&status=completed&_sort=createdAt&_order=desc&_page=1&_limit=10
```

---

## 📝 Response Headers

```
Content-Type: application/json
X-Total-Count: 100 (for paginated responses)
Access-Control-Allow-Origin: *
```

---

## 🔐 Authentication Header

For authenticated requests (when implementing JWT):

```
Authorization: Bearer {token}
```

---

## 📊 Rate Limiting

**Current:** No rate limiting (JSON Server)

**Recommended for Production:**
- 100 requests per 15 minutes per IP
- 1000 requests per hour per user
- Headers: `X-RateLimit-Limit`, `X-RateLimit-Remaining`

---

## 🧪 Testing with curl

```bash
# Get all users
curl http://localhost:3001/users

# Get user by ID
curl http://localhost:3001/users/user_1

# Create project
curl -X POST http://localhost:3001/projects \
  -H "Content-Type: application/json" \
  -d '{"userId":"user_1","title":"New Project"}'

# Update user
curl -X PATCH http://localhost:3001/users/user_1 \
  -H "Content-Type: application/json" \
  -d '{"fullName":"Updated Name"}'

# Delete project
curl -X DELETE http://localhost:3001/projects/proj_1
```

---

## 🔧 Testing with Postman

Import this collection:

```json
{
  "info": {
    "name": "AI Code Generator API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Get Users",
      "request": {
        "method": "GET",
        "header": [],
        "url": {
          "raw": "http://localhost:3001/users",
          "host": ["http://localhost:3001"],
          "path": ["users"]
        }
      }
    }
  ]
}
```

---

## 📚 Additional Resources

- [JSON Server Documentation](https://github.com/typicode/json-server)
- [REST API Best Practices](https://restfulapi.net/)
- [HTTP Status Codes](https://httpstatuses.com/)

---

**API Version:** 1.0.0
**Last Updated:** July 12, 2026
