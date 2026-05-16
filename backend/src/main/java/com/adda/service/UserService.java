package com.adda.service;

import com.adda.dto.UserDTO;
import com.adda.entity.User;
import com.adda.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import jakarta.transaction.Transactional;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public User createUser(String fullName, String email, String password) {
        User user = User.builder()
                .fullName(fullName)
                .email(email)
                .password(passwordEncoder.encode(password))
                .status("Hey there! I'm using Adda 📱")
                .isOnline(false)
                .createdAt(LocalDateTime.now())
                .build();
        return userRepository.save(user);
    }

    public User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + email));
    }

    public User getUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));
    }

    public UserDTO getUserDTOById(Long id) {
        User user = getUserById(id);
        return convertToDTO(user);
    }

    public List<UserDTO> getAllUsers() {
        return userRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<UserDTO> getOnlineUsers() {
        return userRepository.findByIsOnlineTrue().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<UserDTO> searchUsers(String searchTerm) {
        return userRepository.findByFullNameContainingIgnoreCase(searchTerm).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public User setUserOnline(Long userId) {
        User user = getUserById(userId);
        user.setIsOnline(true);
        return userRepository.save(user);
    }

    public User setUserOffline(Long userId) {
        User user = getUserById(userId);
        user.setIsOnline(false);
        user.setLastSeen(LocalDateTime.now());
        return userRepository.save(user);
    }

    public User updateUserStatus(Long userId, String status) {
        User user = getUserById(userId);
        user.setStatus(status);
        return userRepository.save(user);
    }

    public User updateUserProfile(Long userId, String fullName, String status, String profileImageUrl) {
        User user = getUserById(userId);
        if (fullName != null) {
            user.setFullName(fullName);
        }
        if (status != null) {
            user.setStatus(status);
        }
        if (profileImageUrl != null) {
            user.setProfileImageUrl(profileImageUrl);
        }
        return userRepository.save(user);
    }

    private UserDTO convertToDTO(User user) {
        return UserDTO.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .status(user.getStatus())
                .isOnline(user.getIsOnline())
                .lastSeen(user.getLastSeen())
                .profileImageUrl(user.getProfileImageUrl())
                .createdAt(user.getCreatedAt())
                .build();
    }

    public boolean existsByEmail(String email) {
        return userRepository.findByEmail(email).isPresent();
    }
}
