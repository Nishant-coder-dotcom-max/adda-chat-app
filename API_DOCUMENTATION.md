# API Documentation - Adda Chat Application

Complete API reference with examples for all endpoints.

## Base URL

```
http://localhost:8080/api
```

## Authentication

All requests (except `/auth/*`) require a JWT token in the `Authorization` header:

```
Authorization: Bearer <your_jwt_token>
```

## Response Format

All responses follow this format:

```json
{
  "success": true/false,
  "message": "Response message",
  "data": {}
}
```

---

## Authentication Endpoints

### 1. Register User

**Endpoint:** `POST /auth/register`

**Request Body:**
```json
{
  "fullName": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "token": "eyJhbGciOiJIUzUxMiJ9...",
    "id": 1,
    "fullName": "John Doe",
    "email": "john@example.com"
  }
}
```

**Status Codes:**
- `200 OK` - Registration successful
- `400 Bad Request` - Invalid input or email already exists

---

### 2. Login User

**Endpoint:** `POST /auth/login`

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzUxMiJ9...",
    "id": 1,
    "fullName": "John Doe",
    "email": "john@example.com"
  }
}
```

**Status Codes:**
- `200 OK` - Login successful
- `401 Unauthorized` - Invalid credentials

---

## User Endpoints

### 1. Get Current User Profile

**Endpoint:** `GET /users/profile`

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "User profile fetched",
  "data": {
    "id": 1,
    "fullName": "John Doe",
    "email": "john@example.com",
    "status": "Hey there! I'm using Adda 📱",
    "isOnline": true,
    "lastSeen": "2024-01-15T10:30:00",
    "profileImageUrl": null,
    "createdAt": "2024-01-15T09:00:00"
  }
}
```

---

### 2. Get User by ID

**Endpoint:** `GET /users/{id}`

**Parameters:**
- `id` (integer, required) - User ID

**Response:**
```json
{
  "success": true,
  "message": "User fetched",
  "data": {
    "id": 2,
    "fullName": "Jane Smith",
    "email": "jane@example.com",
    "status": "Available",
    "isOnline": true,
    "profileImageUrl": null
  }
}
```

---

### 3. Get All Users

**Endpoint:** `GET /users`

**Response:**
```json
{
  "success": true,
  "message": "All users fetched",
  "data": [
    {
      "id": 1,
      "fullName": "John Doe",
      "email": "john@example.com",
      "isOnline": true
    },
    {
      "id": 2,
      "fullName": "Jane Smith",
      "email": "jane@example.com",
      "isOnline": false
    }
  ]
}
```

---

### 4. Get Online Users

**Endpoint:** `GET /users/online/all`

**Response:**
```json
{
  "success": true,
  "message": "Online users fetched",
  "data": [
    {
      "id": 1,
      "fullName": "John Doe",
      "email": "john@example.com",
      "isOnline": true
    }
  ]
}
```

---

### 5. Search Users

**Endpoint:** `GET /users/search/{term}`

**Parameters:**
- `term` (string, required) - Search term

**Example:** `GET /users/search/john`

**Response:**
```json
{
  "success": true,
  "message": "Search results",
  "data": [
    {
      "id": 1,
      "fullName": "John Doe",
      "email": "john@example.com"
    }
  ]
}
```

---

### 6. Update User Status

**Endpoint:** `PUT /users/{id}/status`

**Parameters:**
- `id` (integer, required) - User ID

**Request Body:**
```
"Working on something exciting! 💻"
```

**Response:**
```json
{
  "success": true,
  "message": "Status updated",
  "data": {
    "id": 1,
    "status": "Working on something exciting! 💻"
  }
}
```

---

### 7. Set User Online

**Endpoint:** `PUT /users/{id}/online`

**Response:**
```json
{
  "success": true,
  "message": "User set online",
  "data": null
}
```

---

### 8. Set User Offline

**Endpoint:** `PUT /users/{id}/offline`

**Response:**
```json
{
  "success": true,
  "message": "User set offline",
  "data": null
}
```

---

## Chat Endpoints

### 1. Send Message

**Endpoint:** `POST /chats`

**Request Body:**
```json
{
  "senderId": 1,
  "receiverId": 2,
  "message": "Hello Jane!",
  "messageType": "TEXT",
  "fileUrl": null,
  "fileName": null
}
```

**Message Types:**
- `TEXT` - Plain text message
- `IMAGE` - Image message
- `FILE` - File attachment
- `EMOJI` - Emoji reaction

**Response:**
```json
{
  "success": true,
  "message": "Message sent",
  "data": {
    "id": 1,
    "senderId": 1,
    "senderName": "John Doe",
    "receiverId": 2,
    "message": "Hello Jane!",
    "messageType": "TEXT",
    "isSeen": false,
    "isDelivered": true,
    "createdAt": "2024-01-15T10:30:00"
  }
}
```

---

### 2. Get Chat History

**Endpoint:** `GET /chats/{userId1}/{userId2}`

**Parameters:**
- `userId1` (integer) - First user ID
- `userId2` (integer) - Second user ID

**Example:** `GET /chats/1/2`

**Response:**
```json
{
  "success": true,
  "message": "Chat history fetched",
  "data": [
    {
      "id": 1,
      "senderId": 1,
      "senderName": "John Doe",
      "receiverId": 2,
      "message": "Hello Jane!",
      "isSeen": true,
      "createdAt": "2024-01-15T10:30:00"
    },
    {
      "id": 2,
      "senderId": 2,
      "senderName": "Jane Smith",
      "receiverId": 1,
      "message": "Hi John!",
      "isSeen": false,
      "createdAt": "2024-01-15T10:31:00"
    }
  ]
}
```

---

### 3. Mark Message as Read

**Endpoint:** `PUT /chats/{chatId}/read`

**Parameters:**
- `chatId` (integer) - Chat message ID

**Response:**
```json
{
  "success": true,
  "message": "Message marked as read",
  "data": null
}
```

---

### 4. Get Unread Message Count

**Endpoint:** `GET /chats/{userId}/unread-count/{senderId}`

**Parameters:**
- `userId` (integer) - User ID
- `senderId` (integer) - Sender ID

**Response:**
```json
{
  "success": true,
  "message": "Unread count fetched",
  "data": 5
}
```

---

### 5. Get Total Unread Messages

**Endpoint:** `GET /chats/{userId}/total-unread`

**Parameters:**
- `userId` (integer) - User ID

**Response:**
```json
{
  "success": true,
  "message": "Total unread count fetched",
  "data": 12
}
```

---

## Group Endpoints

### 1. Create Group

**Endpoint:** `POST /groups`

**Request Body:**
```json
{
  "groupName": "Development Team",
  "description": "Team for development discussion"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Group created successfully",
  "data": {
    "id": 1,
    "groupName": "Development Team",
    "description": "Team for development discussion",
    "createdBy": 1,
    "createdByName": "John Doe",
    "memberCount": 1,
    "createdAt": "2024-01-15T10:30:00"
  }
}
```

---

### 2. Get Group by ID

**Endpoint:** `GET /groups/{id}`

**Response:**
```json
{
  "success": true,
  "message": "Group fetched",
  "data": {
    "id": 1,
    "groupName": "Development Team",
    "memberCount": 3,
    "createdAt": "2024-01-15T10:30:00"
  }
}
```

---

### 3. Get User's Groups

**Endpoint:** `GET /groups/user/{userId}`

**Response:**
```json
{
  "success": true,
  "message": "User groups fetched",
  "data": [
    {
      "id": 1,
      "groupName": "Development Team",
      "memberCount": 3
    },
    {
      "id": 2,
      "groupName": "Design Team",
      "memberCount": 2
    }
  ]
}
```

---

### 4. Get Group Members

**Endpoint:** `GET /groups/{groupId}/members`

**Response:**
```json
{
  "success": true,
  "message": "Group members fetched",
  "data": [
    {
      "id": 1,
      "fullName": "John Doe",
      "email": "john@example.com",
      "isOnline": true
    },
    {
      "id": 2,
      "fullName": "Jane Smith",
      "email": "jane@example.com",
      "isOnline": false
    }
  ]
}
```

---

### 5. Add Member to Group

**Endpoint:** `POST /groups/{groupId}/members/{userId}`

**Response:**
```json
{
  "success": true,
  "message": "Member added to group",
  "data": null
}
```

---

### 6. Remove Member from Group

**Endpoint:** `DELETE /groups/{groupId}/members/{userId}`

**Response:**
```json
{
  "success": true,
  "message": "Member removed from group",
  "data": null
}
```

---

## Group Message Endpoints

### 1. Send Group Message

**Endpoint:** `POST /group-messages`

**Request Body:**
```json
{
  "groupId": 1,
  "message": "Hello team!",
  "messageType": "TEXT"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Message sent",
  "data": null
}
```

---

### 2. Get Group Messages

**Endpoint:** `GET /group-messages/{groupId}`

**Response:**
```json
{
  "success": true,
  "message": "Group messages fetched",
  "data": [
    {
      "id": 1,
      "groupId": 1,
      "senderId": 1,
      "senderName": "John Doe",
      "message": "Hello team!",
      "createdAt": "2024-01-15T10:30:00"
    }
  ]
}
```

---

### 3. Delete Group Message

**Endpoint:** `DELETE /group-messages/{messageId}`

**Response:**
```json
{
  "success": true,
  "message": "Message deleted",
  "data": null
}
```

---

## WebSocket Events

### Real-time Messaging

**Subscribe to:**
```
/user/{userId}/queue/messages
```

**Send:**
```
/app/chat
{
  "senderId": 1,
  "receiverId": 2,
  "message": "Real-time message",
  "messageType": "TEXT"
}
```

---

### Typing Indicators

**Subscribe to:**
```
/user/{userId}/queue/typing
```

**Send:**
```
/app/typing
{
  "senderId": 1,
  "receiverId": 2,
  "isTyping": true
}
```

---

### Online Status

**Subscribe to:**
```
/topic/online-status
```

**Send:**
```
/app/online
{
  "userId": 1,
  "isOnline": true
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Invalid email format"
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Invalid token or token expired"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "User not found"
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

## Rate Limiting

Not yet implemented. Consider adding for production:
- 100 requests per minute per user
- 10 messages per second

---

## Testing with Postman

1. Import the collection from `postman-collection.json` (to be created)
2. Set the `token` variable after login
3. Use variables in headers: `Authorization: Bearer {{token}}`

---

## Code Examples

### cURL

```bash
# Register
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'

# Login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'

# Get profile
curl -X GET http://localhost:8080/api/users/profile \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### JavaScript (Axios)

```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080/api'
});

// Register
api.post('/auth/register', {
  fullName: 'John Doe',
  email: 'john@example.com',
  password: 'password123'
});

// Add token to headers
api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

// Get profile
api.get('/users/profile');

// Send message
api.post('/chats', {
  senderId: 1,
  receiverId: 2,
  message: 'Hello!',
  messageType: 'TEXT'
});
```

---

Last Updated: January 2024
API Version: 1.0
