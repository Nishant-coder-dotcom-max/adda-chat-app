# Development Guidelines - Adda Chat Application

Guidelines for contributing to the Adda project.

## Code Style

### Backend (Java)

#### Naming Conventions
- **Classes**: PascalCase (e.g., `UserService`, `ChatController`)
- **Methods**: camelCase (e.g., `getUserById`, `sendMessage`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `MAX_MESSAGE_LENGTH`)
- **Variables**: camelCase (e.g., `userId`, `chatMessage`)

#### Formatting
```java
// Line length: max 120 characters
// Indentation: 4 spaces
// Braces: Same line (Java style)

public class UserService {
    private final UserRepository userRepository;
    
    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }
    
    public User getUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
}
```

#### Documentation
```java
/**
 * Creates a new user with the provided information.
 * 
 * @param fullName the user's full name (required)
 * @param email the user's email (must be unique)
 * @param password the user's password (will be encrypted)
 * @return the created User entity
 * @throws RuntimeException if email already exists
 */
public User createUser(String fullName, String email, String password) {
    // implementation
}
```

#### Spring Best Practices
```java
// ✅ Good: Dependency Injection
@Service
public class UserService {
    private final UserRepository userRepository;
    
    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }
}

// ❌ Bad: Field Injection
@Service
public class UserService {
    @Autowired
    private UserRepository userRepository;
}
```

### Frontend (JavaScript/React)

#### Naming Conventions
- **Components**: PascalCase (e.g., `ChatWindow`, `MessageBubble`)
- **Functions**: camelCase (e.g., `handleSendMessage`, `fetchMessages`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `MAX_MESSAGE_LENGTH`)
- **Variables**: camelCase (e.g., `isTyping`, `messageList`)

#### Formatting
```javascript
// Line length: max 100 characters
// Indentation: 2 spaces
// Semicolons: Always use

import React, { useState } from 'react';

export default function MessageComponent({ message }) {
  const [isRead, setIsRead] = useState(false);
  
  const handleMarkAsRead = () => {
    setIsRead(true);
  };
  
  return (
    <div className="message">
      <p>{message.text}</p>
      <button onClick={handleMarkAsRead}>Mark as Read</button>
    </div>
  );
}
```

#### Documentation
```javascript
/**
 * Sends a chat message to another user.
 * 
 * @param {Object} messageData - The message data
 * @param {number} messageData.senderId - ID of the sender
 * @param {number} messageData.receiverId - ID of the receiver
 * @param {string} messageData.message - The message content
 * @returns {Promise<Object>} The saved message with ID and timestamp
 * @throws {Error} If message content is empty
 */
async function sendMessage(messageData) {
  // implementation
}
```

## Project Structure Best Practices

### Backend
```java
// Good structure:
controller/     // Request handling
service/        // Business logic
repository/     // Data access
entity/         // Database models
dto/            // Data transfer objects
security/       // Security configuration
websocket/      // Real-time messaging
```

### Frontend
```
components/     // Reusable components
pages/          // Page components
context/        // React Context providers
services/       // API and utility services
styles/         // CSS and Tailwind configs
```

## Commit Messages

### Format
```
<type>: <subject>

<body>

<footer>
```

### Types
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `style`: Code style changes
- `refactor`: Code refactoring
- `perf`: Performance improvement
- `test`: Tests
- `chore`: Build or dependency updates

### Examples

```
feat: add typing indicator support

- Implement typing indicator UI
- Add WebSocket handler for typing events
- Update message component to show typing status

Closes #123
```

```
fix: resolve message not showing in chat window

- Fix timestamp parsing issue
- Ensure messages are displayed in correct order

Fixes #456
```

```
refactor: extract chat message logic into separate component

- Create MessageBubble component
- Reduce code duplication in ChatWindow
- Improve component reusability
```

## Testing

### Backend Unit Tests

```java
@SpringBootTest
class UserServiceTest {
    
    @Mock
    private UserRepository userRepository;
    
    @InjectMocks
    private UserService userService;
    
    @Test
    void testGetUserById() {
        // Arrange
        User expectedUser = User.builder()
                .id(1L)
                .fullName("John Doe")
                .email("john@example.com")
                .build();
        when(userRepository.findById(1L))
                .thenReturn(Optional.of(expectedUser));
        
        // Act
        User result = userService.getUserById(1L);
        
        // Assert
        assertEquals("John Doe", result.getFullName());
        verify(userRepository).findById(1L);
    }
}
```

### Frontend Component Tests

```javascript
import { render, screen, fireEvent } from '@testing-library/react';
import MessageBubble from './MessageBubble';

describe('MessageBubble Component', () => {
  test('renders message text correctly', () => {
    const message = {
      id: 1,
      message: 'Hello World',
      createdAt: new Date().toISOString()
    };
    
    render(<MessageBubble message={message} isOwn={true} />);
    expect(screen.getByText('Hello World')).toBeInTheDocument();
  });
  
  test('shows seen status for own messages', () => {
    const message = {
      message: 'Test',
      isSeen: true,
      createdAt: new Date().toISOString()
    };
    
    render(<MessageBubble message={message} isOwn={true} />);
    // Add assertion for seen status icon
  });
});
```

## Performance Optimization

### Backend
```java
// ✅ Use pagination for large datasets
@Query("SELECT u FROM User u WHERE u.isOnline = true")
Page<User> findOnlineUsers(Pageable pageable);

// ❌ Avoid fetching all records
@Query("SELECT u FROM User u WHERE u.isOnline = true")
List<User> findAllOnlineUsers();

// ✅ Use indexes on frequently queried columns
@Column(unique = true, name = "email")
private String email;

// ✅ Use lazy loading for relationships
@OneToMany(fetch = FetchType.LAZY, mappedBy = "user")
private List<Chat> chats;
```

### Frontend
```javascript
// ✅ Use React.memo for expensive components
export default React.memo(MessageBubble);

// ✅ Use useCallback to memoize functions
const handleSendMessage = useCallback((message) => {
  // send message
}, [dependency]);

// ✅ Lazy load components
const ChatWindow = lazy(() => import('./ChatWindow'));

// ❌ Unnecessary re-renders
const Component = () => {
  const [items, setItems] = useState([]);
  
  // This will cause re-renders even if items didn't change
  const handleUpdate = () => {
    setItems(items); // ❌
  };
  
  // ✅ Better approach
  const handleUpdate = useCallback(() => {
    // update logic
  }, []);
};
```

## Error Handling

### Backend
```java
// Create custom exceptions
@Getter
public class ResourceNotFoundException extends RuntimeException {
    private final String resourceName;
    private final String fieldName;
    private final Object fieldValue;
    
    public ResourceNotFoundException(String resourceName, String fieldName, Object fieldValue) {
        super(String.format("%s not found with %s: '%s'", 
                resourceName, fieldName, fieldValue));
        this.resourceName = resourceName;
        this.fieldName = fieldName;
        this.fieldValue = fieldValue;
    }
}

// Use global exception handler
@ControllerAdvice
public class GlobalExceptionHandler {
    
    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<?> handleResourceNotFoundException(
            ResourceNotFoundException ex) {
        return ResponseEntity
                .status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error(ex.getMessage()));
    }
}
```

### Frontend
```javascript
// Create error boundary
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  
  static getDerivedStateFromError(error) {
    return { hasError: true };
  }
  
  componentDidCatch(error, errorInfo) {
    console.error('Error caught:', error, errorInfo);
  }
  
  render() {
    if (this.state.hasError) {
      return <h1>Something went wrong</h1>;
    }
    return this.props.children;
  }
}
```

## Security Best Practices

### Backend
```java
// ✅ Always validate input
@PostMapping("/messages")
public ResponseEntity<?> sendMessage(@Valid @RequestBody ChatMessageRequest request) {
    // Validation happens automatically
}

// ✅ Use parameterized queries (done by JPA automatically)
// ❌ Never use string concatenation for queries

// ✅ Hash passwords
new BCryptPasswordEncoder().encode(password);

// ✅ Validate JWT tokens
if (tokenProvider.validateToken(jwt)) {
    // process request
}
```

### Frontend
```javascript
// ✅ Store sensitive data carefully
localStorage.setItem('token', token); // JWT is ok

// ❌ Never store passwords
// ❌ Never log sensitive information

// ✅ Use HTTPS only in production
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL,
  withCredentials: true
});

// ✅ Sanitize user input
const sanitizedMessage = message.replace(/<script>/g, '');
```

## Common Issues & Solutions

### Issue: Messages not appearing in real-time
- Check WebSocket connection status
- Verify STOMP endpoints are correct
- Check browser console for errors

### Issue: Login token not persisting
- Check localStorage is enabled
- Verify token is being saved correctly
- Check Authorization header format

### Issue: CORS errors
- Update SecurityConfig allowedOrigins
- Verify frontend URL is in whitelist
- Check browser console for specific error

## Code Review Checklist

- [ ] Code follows style guidelines
- [ ] No console.log or debug statements left
- [ ] Proper error handling implemented
- [ ] Tests written and passing
- [ ] Documentation updated
- [ ] No security vulnerabilities
- [ ] Performance optimized
- [ ] Backward compatible (if applicable)

## Useful Commands

### Backend
```bash
# Run tests
mvn test

# Check code style
mvn checkstyle:check

# Build with optimizations
mvn clean install -DskipTests

# Run with debug
mvn -X spring-boot:run
```

### Frontend
```bash
# Lint code
npm run lint

# Format code
npx prettier --write src/

# Build for production
npm run build

# Analyze bundle size
npm install --save-dev source-map-explorer
source-map-explorer 'dist/**/*.js'
```

## Resources

- [Spring Boot Documentation](https://spring.io/projects/spring-boot)
- [React Documentation](https://react.dev)
- [Google Java Style Guide](https://google.github.io/styleguide/javaguide.html)
- [Airbnb JavaScript Style Guide](https://github.com/airbnb/javascript)

---

Last Updated: January 2024
