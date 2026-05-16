# 🧡 Adda - Bengali Chat Application

A modern, real-time full-stack chat web application inspired by Bengali culture and traditional adda conversations. Built with Java Spring Boot backend and React frontend, featuring WhatsApp-style functionality with beautiful Bengali-themed UI.

![Adda Chat App](https://img.shields.io/badge/Adda-Chat%20Application-red?style=flat-square)
![Java](https://img.shields.io/badge/Java-17-orange?style=flat-square)
![React](https://img.shields.io/badge/React-18-blue?style=flat-square)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.1.5-green?style=flat-square)

## 🎯 Features

### Core Functionality
- ✅ User registration and login with JWT authentication
- ✅ Real-time one-to-one messaging
- ✅ Group chat functionality
- ✅ Online/offline user status tracking
- ✅ Typing indicators
- ✅ Message seen/delivered status
- ✅ Chat history persisted in MySQL
- ✅ Unread message count
- ✅ User search functionality

### UI/UX Features
- ✅ WhatsApp Web-style chat interface
- ✅ Beautiful Bengali-inspired color theme (red, maroon, cream)
- ✅ Dark mode support
- ✅ Responsive mobile and desktop design
- ✅ Smooth animations and transitions
- ✅ Emoji support
- ✅ User profile management
- ✅ Modern glassmorphism effects

### Advanced Features
- ✅ WebSocket/STOMP for real-time messaging
- ✅ JWT token-based authentication
- ✅ Spring Security integration
- ✅ Clean architecture (Controller-Service-Repository pattern)
- ✅ Comprehensive error handling
- ✅ CORS enabled for frontend

## 🏗️ Tech Stack

### Backend
- **Java 17** - Programming language
- **Spring Boot 3.1.5** - Framework
- **Spring Security** - Authentication & Authorization
- **Spring Data JPA** - ORM
- **MySQL 8** - Database
- **WebSocket/STOMP** - Real-time messaging
- **JWT (jjwt)** - Token-based authentication
- **Lombok** - Boilerplate reduction
- **Maven** - Build tool

### Frontend
- **React 18** - UI library
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Axios** - HTTP client
- **React Router** - Navigation
- **SockJS/STOMP** - WebSocket client
- **Lucide React** - Icons

### Database
- **MySQL 8** - Relational database
- **Structured schema** with 8 tables

## 📁 Project Structure

```
Adda/
├── backend/
│   ├── src/main/java/com/adda/
│   │   ├── controller/        # REST API endpoints
│   │   ├── service/           # Business logic
│   │   ├── repository/        # Database access
│   │   ├── entity/            # JPA entities
│   │   ├── dto/               # Data transfer objects
│   │   ├── security/          # JWT & Security config
│   │   ├── websocket/         # WebSocket handlers
│   │   └── AddaApplication.java
│   ├── src/main/resources/
│   │   └── application.yml    # Application config
│   └── pom.xml               # Maven dependencies
├── frontend/
│   ├── src/
│   │   ├── pages/            # Page components
│   │   ├── components/       # Reusable components
│   │   ├── context/          # React context (Auth, Chat)
│   │   ├── services/         # API & WebSocket services
│   │   ├── styles/           # Tailwind CSS
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── index.html
└── database-schema.sql       # MySQL schema
```

## 🚀 Getting Started

### Prerequisites
- Java 17 or higher
- Node.js 16+
- MySQL 8
- Maven 3.6+

### Backend Setup

1. **Create MySQL Database**
```bash
mysql -u root -p < database-schema.sql
```

2. **Configure Backend**
Update `backend/src/main/resources/application.yml`:
```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/adda_db
    username: root
    password: your_password
```

3. **Build & Run**
```bash
cd backend
mvn clean install
mvn spring-boot:run
```

The backend runs on `http://localhost:8080`

### Frontend Setup

1. **Install Dependencies**
```bash
cd frontend
npm install
```

2. **Run Development Server**
```bash
npm run dev
```

The frontend runs on `http://localhost:3000`

3. **Build for Production**
```bash
npm run build
```

## 📱 Usage

### Register & Login
1. Open `http://localhost:3000` in your browser
2. Click "Register" and create a new account
3. Login with your credentials
4. Start chatting!

### Start Chatting
1. Select a user from the sidebar
2. Type your message and hit send
3. Messages are synced in real-time via WebSocket
4. Toggle dark mode with the moon icon

## 🔐 Authentication Flow

1. User registers/logs in
2. Backend generates JWT token
3. Token stored in localStorage on frontend
4. Token sent in Authorization header for protected routes
5. Token validated by JwtAuthenticationFilter for each request

## 🔄 Real-Time Messaging Flow

```
User A → Send Message → HTTP POST /api/chats → Database
                     ↓
                WebSocket Handler
                     ↓
              STOMP Message Broker
                     ↓
            User B Receives Message ← WebSocket Queue
```

## 📊 Database Schema

### Users Table
- Stores user profiles and authentication
- Tracks online status and last seen

### Chats Table
- One-to-one conversation messages
- Message type (TEXT, IMAGE, FILE)
- Seen/delivered status

### Groups Table
- Group information
- Creator and metadata

### Group_Members Table
- Maps users to groups
- Join timestamps

### Group_Messages Table
- Group conversation messages
- Similar to Chats but for groups

## 🎨 Color Palette (Bengali Inspired)

- **Primary Red**: `#C41E3A` (Adda Red)
- **Dark Maroon**: `#4a0000` (Deep Maroon)
- **Cream**: `#FFF8F0` (Cream Background)
- **Terracotta**: `#CC5500` (Accent Color)
- **Dark**: `#1a1a1a` (Dark Mode)

## 📝 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Users
- `GET /api/users/profile` - Get current user
- `GET /api/users/{id}` - Get user by ID
- `GET /api/users` - Get all users
- `GET /api/users/online/all` - Get online users
- `GET /api/users/search/{term}` - Search users

### Messages
- `POST /api/chats` - Send message
- `GET /api/chats/{userId1}/{userId2}` - Get chat history
- `PUT /api/chats/{id}/read` - Mark as read
- `GET /api/chats/{userId}/unread-count/{senderId}` - Get unread count

### Groups
- `POST /api/groups` - Create group
- `GET /api/groups/{id}` - Get group
- `GET /api/groups/user/{userId}` - Get user's groups
- `GET /api/groups/{id}/members` - Get group members
- `POST /api/groups/{id}/members/{userId}` - Add member
- `DELETE /api/groups/{id}/members/{userId}` - Remove member

## 🔧 Configuration

### JWT Configuration
Update in `application.yml`:
```yaml
jwt:
  secret: "Your-Secret-Key-For-JWT"
  expiration: 86400000 # 24 hours
```

### CORS Configuration
Update in `SecurityConfig.java` to allow frontend origins

## 🐛 Troubleshooting

### WebSocket Connection Issues
- Ensure backend is running on port 8080
- Check CORS configuration
- Verify SockJS endpoint is accessible

### Database Connection Issues
- Check MySQL is running
- Verify database credentials in `application.yml`
- Ensure `adda_db` database is created

### Frontend Build Issues
- Clear node_modules: `rm -rf node_modules && npm install`
- Clear cache: `npm run build --reset-cache`

## 📚 Future Enhancements

- [ ] Voice and video calling
- [ ] File and media sharing
- [ ] Message search functionality
- [ ] Message reactions and emojis
- [ ] User blocking/reporting
- [ ] End-to-end encryption
- [ ] Message forwarding
- [ ] Scheduled messages
- [ ] Read receipts for groups
- [ ] User presence activity log

## 📄 License

This project is licensed under the MIT License - see LICENSE file for details.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 👨‍💻 Author

Built with ❤️ inspired by Bengali culture and traditional adda conversations.

---

**Happy Chatting! 🧡 Adda** - Where conversations flow like Bengali tea at the tea stall!
