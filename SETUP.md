# 🚀 Adda - Setup Guide

Complete step-by-step guide to set up and run the Adda chat application.

## Prerequisites

Before you start, make sure you have installed:

- **Java JDK 17 or higher** - Download from [oracle.com](https://www.oracle.com/java/technologies/downloads/)
- **Node.js 16+** - Download from [nodejs.org](https://nodejs.org/)
- **MySQL 8** - Download from [mysql.com](https://www.mysql.com/downloads/)
- **Maven 3.6+** - Download from [maven.apache.org](https://maven.apache.org/)
- **Git** (optional) - For version control
- **VS Code or IntelliJ IDEA** - IDE of your choice

### Verify Installation

```bash
# Check Java
java -version

# Check Node.js and npm
node --version
npm --version

# Check Maven
mvn --version

# Check MySQL
mysql --version
```

## Step 1: Database Setup

### 1.1 Start MySQL Server

**Windows:**
```bash
# Start MySQL service
net start MySQL80
```

**Mac:**
```bash
# Start MySQL
brew services start mysql
```

**Linux:**
```bash
# Start MySQL
sudo systemctl start mysql
```

### 1.2 Create Database

```bash
# Login to MySQL
mysql -u root -p

# Enter password when prompted
# Then run these commands:
CREATE DATABASE adda_db;
USE adda_db;

# Exit MySQL
EXIT;
```

### 1.3 Import Database Schema

```bash
# From the Adda project root directory
mysql -u root -p adda_db < database-schema.sql
```

Verify tables are created:
```bash
mysql -u root -p -e "USE adda_db; SHOW TABLES;"
```

## Step 2: Backend Setup

### 2.1 Navigate to Backend Directory

```bash
cd backend
```

### 2.2 Configure Database Connection

Edit `src/main/resources/application.yml`:

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/adda_db
    username: root
    password: your_mysql_password  # Change this
  jpa:
    hibernate:
      ddl-auto: update  # Keep as 'update' for development
```

### 2.3 Configure JWT Secret (Optional but Recommended)

Update the JWT secret in `application.yml`:

```yaml
jwt:
  secret: "Your-Very-Long-Secret-Key-For-JWT-Token-Generation-Change-This-In-Production"
  expiration: 86400000  # 24 hours in milliseconds
```

### 2.4 Build Backend

```bash
mvn clean install
```

This will download all dependencies (first time may take 2-3 minutes).

### 2.5 Run Backend

```bash
mvn spring-boot:run
```

Or from IDE:
- Open `AddaApplication.java`
- Click Run button

**Expected Output:**
```
...
2024-01-15 10:30:45 - Started AddaApplication in 3.245 seconds
2024-01-15 10:30:45 - Tomcat started on port(s): 8080 (http)
```

Backend is now running on `http://localhost:8080`

### 2.6 Verify Backend

Open in browser or Postman:
```
http://localhost:8080/api/users/online/all
```

You should see a response (may be empty array initially).

## Step 3: Frontend Setup

### 3.1 Navigate to Frontend Directory

```bash
cd ../frontend
```

### 3.2 Install Dependencies

```bash
npm install
```

This will install all packages from `package.json`.

### 3.3 Configure API Base URL

Check `src/services/api.js`:

```javascript
const API_BASE_URL = '/api';
```

This should match your backend URL configured in `vite.config.js`.

### 3.4 Run Development Server

```bash
npm run dev
```

**Expected Output:**
```
  VITE v5.0.8  ready in 234 ms

  ➜  Local:   http://localhost:3000/
  ➜  press h to show help
```

Frontend is now running on `http://localhost:3000`

### 3.5 Open in Browser

Go to `http://localhost:3000`

You should see the Adda login page.

## Step 4: Test the Application

### 4.1 Create First User

1. Click "Register"
2. Fill in:
   - Full Name: `Alice`
   - Email: `alice@test.com`
   - Password: `password123`
   - Confirm Password: `password123`
3. Click "Create Account"

### 4.2 Create Second User

Open in another browser/incognito window:
1. Go to `http://localhost:3000`
2. Click "Register"
3. Fill in:
   - Full Name: `Bob`
   - Email: `bob@test.com`
   - Password: `password123`
   - Confirm Password: `password123`
4. Click "Create Account"

### 4.3 Test Messaging

**In Alice's window:**
1. Click on "Bob" in the sidebar
2. Type a message: "Hi Bob! 👋"
3. Click send (or press Enter)

**In Bob's window:**
1. You should see Alice in the sidebar
2. Click on "Alice"
3. You should see the message from Alice!
4. Type a reply: "Hi Alice! 🙂"
5. Send message

**Both windows** should update in real-time!

## Step 5: Features to Try

### Dark Mode
- Click the moon icon in the top-right of the sidebar
- UI switches to dark mode
- Try again - it switches back

### Online Status
- Look for green dot next to user names when they're online
- Close one browser window
- The user should go offline in the other window

### Search Users
- Type in the search box in the sidebar
- See filtered results

### Unread Messages
- When Alice sends a message to Bob, Bob sees a red badge
- Message count decreases when Bob reads the message

### Message Status
- Messages show single tick ✓ when delivered
- Double tick ✓✓ when read

## 🔧 Troubleshooting

### Backend won't start

**Error: "Port 8080 already in use"**
```bash
# Kill process on port 8080
# Windows:
netstat -ano | findstr :8080
taskkill /PID <PID> /F

# Mac/Linux:
lsof -ti:8080 | xargs kill -9
```

**Error: "Connection refused"**
- Make sure MySQL is running
- Check database credentials in `application.yml`

### Frontend won't start

**Error: "npm: command not found"**
- Node.js is not installed properly
- Reinstall from nodejs.org

**Error: "Module not found"**
```bash
cd frontend
rm -rf node_modules
npm install
```

### WebSocket connection issues

**Symptoms:** Messages send but don't appear in real-time

Check console (F12 → Console tab):
- Look for WebSocket errors
- Verify backend is running
- Check CORS configuration

### Messages not syncing

1. Hard refresh (Ctrl+Shift+R)
2. Clear localStorage:
   ```javascript
   // In browser console:
   localStorage.clear()
   location.reload()
   ```
3. Check browser console for errors

## 📊 Development Workflow

### Making Backend Changes

1. Edit code in `backend/src/main/java/`
2. Stop running server (Ctrl+C)
3. Run `mvn spring-boot:run` again
4. Or use IDE auto-reload feature

### Making Frontend Changes

1. Edit code in `frontend/src/`
2. Vite automatically reloads on file save
3. Check browser console for errors

## 🗂️ File Locations

Important files to know:

```
backend/
  └── src/main/resources/
      └── application.yml          # Database config
  
frontend/
  ├── src/pages/
  │   ├── LoginPage.jsx           # Login UI
  │   ├── RegisterPage.jsx        # Register UI
  │   └── ChatPage.jsx            # Main chat UI
  ├── src/components/
  │   ├── Sidebar.jsx             # Chat list
  │   ├── ChatWindow.jsx          # Message display
  │   └── MessageBubble.jsx       # Message styling
  ├── src/context/
  │   ├── AuthContext.jsx         # Auth state
  │   └── ChatContext.jsx         # Chat state
  └── src/services/
      ├── api.js                  # API calls
      └── websocket.js            # WebSocket setup
```

## 🎓 Learning Resources

### For Backend Development:
- [Spring Boot Documentation](https://spring.io/projects/spring-boot)
- [Spring Security](https://spring.io/projects/spring-security)
- [Spring Data JPA](https://spring.io/projects/spring-data-jpa)

### For Frontend Development:
- [React Documentation](https://react.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [Vite Guide](https://vitejs.dev)

## ✅ Next Steps

1. Explore the codebase
2. Add new features
3. Deploy to production
4. Customize UI and branding

## 📞 Support

If you encounter issues:

1. Check this guide thoroughly
2. Review error messages in console
3. Check backend logs
4. Check browser console (F12)

Good luck! 🚀
