# Project Architecture - Adda Chat Application

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Frontend (React + Tailwind)               │
│  ┌────────────┐  ┌──────────────┐  ┌─────────────────────────┐  │
│  │   Pages    │  │ Components   │  │  Services & Context     │  │
│  ├────────────┤  ├──────────────┤  ├─────────────────────────┤  │
│  │ Login      │  │ Sidebar      │  │ AuthContext             │  │
│  │ Register   │  │ ChatWindow   │  │ ChatContext             │  │
│  │ Chat       │  │ MessageBubble│  │ API Service (axios)     │  │
│  │            │  │              │  │ WebSocket Service       │  │
│  └────────────┘  └──────────────┘  └─────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                          ↓ HTTP/WebSocket
┌─────────────────────────────────────────────────────────────────┐
│                 Backend (Spring Boot + Java)                     │
│  ┌────────────────┐  ┌──────────────┐  ┌──────────────────┐    │
│  │  Controllers   │  │   Services   │  │  Repositories    │    │
│  ├────────────────┤  ├──────────────┤  ├──────────────────┤    │
│  │ AuthController │  │ AuthService  │  │ UserRepository   │    │
│  │ UserController │  │ UserService  │  │ ChatRepository   │    │
│  │ ChatController │  │ ChatService  │  │ GroupRepository  │    │
│  │ GroupController│  │ GroupService │  │ etc.             │    │
│  └────────────────┘  └──────────────┘  └──────────────────┘    │
│                                                                   │
│  ┌──────────────────┐  ┌────────────┐  ┌──────────────────┐    │
│  │    Security      │  │   DTOs     │  │   WebSocket      │    │
│  ├──────────────────┤  ├────────────┤  ├──────────────────┤    │
│  │ SecurityConfig   │  │ UserDTO    │  │ WebSocketConfig  │    │
│  │ JwtTokenProvider │  │ ChatDTO    │  │ ChatWebSocket    │    │
│  │ JwtAuthFilter    │  │ etc.       │  │ Controller       │    │
│  │ UserDetailsServ. │  │            │  │                  │    │
│  └──────────────────┘  └────────────┘  └──────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
                          ↓ JPA/Hibernate
┌─────────────────────────────────────────────────────────────────┐
│                         MySQL Database                           │
│  ┌──────────┐ ┌──────────┐ ┌────────┐ ┌──────────────────────┐│
│  │  Users   │ │  Chats   │ │ Groups │ │ Group_Members, etc.  ││
│  └──────────┘ └──────────┘ └────────┘ └──────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
```

## Detailed Component Architecture

### Frontend Layer

#### 1. Pages
- **LoginPage.jsx** - User authentication
- **RegisterPage.jsx** - User registration
- **ChatPage.jsx** - Main chat interface

#### 2. Components
- **Sidebar.jsx** - User list with search and online status
- **ChatWindow.jsx** - Message display and input area
- **MessageBubble.jsx** - Individual message styling

#### 3. Context (State Management)
- **AuthContext** - User authentication state
- **ChatContext** - Chat and messaging state

#### 4. Services
- **api.js** - HTTP API calls using axios
- **websocket.js** - Real-time messaging via WebSocket

### Backend Layer

#### 1. Controllers (HTTP Endpoints)
```
AuthController    → /api/auth/login, /api/auth/register
UserController    → /api/users/*
ChatController    → /api/chats/*
GroupController   → /api/groups/*
GroupMessageCtrl  → /api/group-messages/*
```

#### 2. Services (Business Logic)
- AuthService - User registration/login
- UserService - User management
- ChatService - One-to-one messaging
- GroupService - Group management
- GroupMessageService - Group messaging

#### 3. Repositories (Data Access)
- UserRepository - User DB queries
- ChatRepository - Chat message queries
- GroupRepository - Group queries
- GroupMemberRepository - Group member queries
- GroupMessageRepository - Group message queries

#### 4. Entities (Database Models)
```
User ─→ Chat, Group, GroupMember
Chat ─→ User (sender, receiver)
Group ─→ User (creator), GroupMember
GroupMember ─→ Group, User
GroupMessage ─→ Group, User
```

#### 5. Security Layer
- **SecurityConfig** - Spring Security configuration
- **JwtTokenProvider** - JWT token generation/validation
- **JwtAuthenticationFilter** - Request filter for token validation
- **CustomUserDetailsService** - User details provider

#### 6. WebSocket/Real-time
- **WebSocketConfig** - STOMP configuration
- **ChatWebSocketController** - Real-time message handling
- **TypingIndicator** - Typing status messages
- **UserStatusUpdate** - Online/offline status

## Data Flow Diagrams

### Authentication Flow

```
User Input (Login)
    ↓
LoginPage Component
    ↓
useAuth().login() → API POST /auth/login
    ↓
AuthController.login()
    ↓
AuthService.login() 
    → AuthenticationManager.authenticate()
    ↓
CustomUserDetailsService.loadUserByUsername()
    ↓
Password verification (BCrypt)
    ↓
JwtTokenProvider.generateToken()
    ↓
Return JWT + User Info
    ↓
Store token in localStorage
    ↓
Set Authorization header
    ↓
Navigate to /chat
```

### Message Flow (One-to-One)

```
Sender Types Message
    ↓
ChatWindow Input
    ↓
handleSendMessage()
    ↓
API POST /api/chats (HTTP)
    ├→ ChatController.sendMessage()
    │   ↓
    │   ChatService.saveChat()
    │   ↓
    │   Save to Database
    │   ↓
    │   Return saved message
    │
    └→ Also send via WebSocket
        ↓
        WebSocketService.sendMessage()
        ↓
        ChatWebSocketController
        ↓
        STOMP Message Broker
        ↓
        /user/{receiverId}/queue/messages
        ↓
        Receiver's Frontend
        ↓
        ChatWindow updates display
```

### Real-time Status Flow

```
User connects to chat
    ↓
WebSocketService.connect(userId)
    ↓
SockJS + STOMP handshake with /ws endpoint
    ↓
Subscribe to:
  - /user/{userId}/queue/messages (personal messages)
  - /user/{userId}/queue/typing (typing indicators)
  - /topic/online-status (status updates)
    ↓
Other users send WebSocket message
    ↓
WebSocketConfig routes message
    ↓
Relevant users receive update
    ↓
Frontend state updates
    ↓
UI re-renders
```

## Authentication & Authorization

### JWT Token Structure

```
Header.Payload.Signature

Header: 
{
  "alg": "HS512",
  "typ": "JWT"
}

Payload:
{
  "sub": "user@email.com",
  "iat": 1234567890,
  "exp": 1234654290
}

Signature: HMACSHA512(base64(header) + "." + base64(payload), secret)
```

### Request Flow

```
Frontend HTTP Request
    ↓
Add Authorization Header: Bearer {token}
    ↓
Axios interceptor adds header
    ↓
Backend receives request
    ↓
JwtAuthenticationFilter intercepts
    ↓
Extract JWT from header
    ↓
JwtTokenProvider.validateToken()
    ├─ Parse JWT with secret key
    ├─ Check expiration
    └─ Return valid/invalid
        ↓
    If valid:
    ├ Extract username (email)
    ├ Create UsernamePasswordAuthenticationToken
    └ Set in SecurityContext
        ↓
    If invalid:
    └ Return 401 Unauthorized
        ↓
Request proceeds to endpoint
    ↓
Spring Security @PreAuthorize annotations checked
    ↓
Controller method executes
```

## Database Schema

### Entity Relationships

```
User (1) ─────────(N) Chat (as sender)
User (1) ─────────(N) Chat (as receiver)
User (1) ─────────(N) Group (as creator)
User (1) ─────────(N) GroupMember
Group (1) ────────(N) GroupMember
Group (1) ────────(N) GroupMessage
User (1) ─────────(N) GroupMessage (as sender)
```

### Table Structure

```
users
├── id (PK)
├── full_name
├── email (UNIQUE)
├── password (encrypted)
├── profile_image_url
├── status
├── is_online
├── last_seen
└── timestamps

chats
├── id (PK)
├── sender_id (FK → users)
├── receiver_id (FK → users)
├── message
├── message_type
├── is_seen
├── is_delivered
├── file_url
├── timestamps

groups
├── id (PK)
├── group_name
├── group_image_url
├── description
├── created_by (FK → users)
└── timestamps

group_members
├── id (PK)
├── group_id (FK → groups)
├── user_id (FK → users)
└── joined_at

group_messages
├── id (PK)
├── group_id (FK → groups)
├── sender_id (FK → users)
├── message
├── message_type
├── file_url
└── timestamps
```

## Deployment Architecture

### Production Setup

```
┌─────────────────┐
│  Client Browser │
│ (HTTPS Request) │
└────────┬────────┘
         ↓
┌─────────────────────────────────────┐
│  Nginx Reverse Proxy / Load Balancer │
│  (Handles SSL, compression, etc.)    │
└────────┬────────────────────────────┘
         ↓
┌─────────────────────────────────────┐
│  Spring Boot Application Container   │
│  (Docker / Kubernetes)               │
│  - Java 17 + Spring Boot 3.1.5       │
│  - Port 8080 (internal)              │
└────────┬────────────────────────────┘
         ↓
┌─────────────────────────────────────┐
│  MySQL Database                     │
│  - Master-Slave Replication         │
│  - Automated Backups               │
│  - Connection Pooling              │
└─────────────────────────────────────┘
```

## API Versioning Strategy

```
/api/v1/auth/*          (current: v1)
/api/v1/users/*
/api/v1/chats/*
/api/v1/groups/*

Future versions can be added as:
/api/v2/auth/*
/api/v2/users/*
etc.
```

## Performance Considerations

1. **Database Indexing**
   - Indexed on: email, user_id, sender_id, receiver_id, created_at

2. **Caching**
   - Could implement Redis for user online status
   - Cache frequently accessed user lists

3. **Message Pagination**
   - Fetch messages in batches (lazy loading)
   - Reduces load on initial page load

4. **Connection Pooling**
   - HikariCP (default with Spring Boot)
   - Max pool size: 10-20 connections

5. **WebSocket Optimization**
   - STOMP with SockJS fallback
   - Heartbeat configuration
   - Connection limits per user

## Security Measures

1. **Authentication**
   - JWT tokens with expiration
   - Secure password hashing (BCrypt)

2. **Authorization**
   - Role-based access control (can be extended)
   - User isolation (can only see own messages)

3. **Data Protection**
   - HTTPS/TLS in production
   - SQL injection prevention (JPA/parameterized queries)
   - CORS configuration

4. **Best Practices**
   - CSRF tokens (configured in SecurityConfig)
   - Input validation on both frontend and backend
   - Secure headers configuration

---

This architecture ensures:
- ✅ Scalability
- ✅ Maintainability
- ✅ Security
- ✅ Real-time communication
- ✅ Clean code separation
