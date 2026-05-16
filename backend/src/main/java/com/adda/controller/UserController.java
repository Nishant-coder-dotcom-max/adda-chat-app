package com.adda.controller;

import com.adda.dto.ApiResponse;
import com.adda.dto.UserDTO;
import com.adda.entity.User;
import com.adda.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/users")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class UserController {

    @Autowired
    private UserService userService;

    @GetMapping("/profile")
    public ResponseEntity<?> getCurrentUserProfile(Authentication authentication) {
        try {
            User user = userService.getUserByEmail(authentication.getName());
            UserDTO userDTO = UserDTO.builder()
                    .id(user.getId())
                    .fullName(user.getFullName())
                    .email(user.getEmail())
                    .status(user.getStatus())
                    .isOnline(user.getIsOnline())
                    .lastSeen(user.getLastSeen())
                    .profileImageUrl(user.getProfileImageUrl())
                    .createdAt(user.getCreatedAt())
                    .build();
            return ResponseEntity.ok(ApiResponse.success("User profile fetched", userDTO));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getUserById(@PathVariable Long id) {
        try {
            UserDTO user = userService.getUserDTOById(id);
            return ResponseEntity.ok(ApiResponse.success("User fetched", user));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping
    public ResponseEntity<?> getAllUsers() {
        try {
            List<UserDTO> users = userService.getAllUsers();
            return ResponseEntity.ok(ApiResponse.success("All users fetched", users));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/online/all")
    public ResponseEntity<?> getOnlineUsers() {
        try {
            List<UserDTO> users = userService.getOnlineUsers();
            return ResponseEntity.ok(ApiResponse.success("Online users fetched", users));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/search/{term}")
    public ResponseEntity<?> searchUsers(@PathVariable String term) {
        try {
            List<UserDTO> users = userService.searchUsers(term);
            return ResponseEntity.ok(ApiResponse.success("Search results", users));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateUserStatus(@PathVariable Long id, @RequestBody String status) {
        try {
            User user = userService.updateUserStatus(id, status);
            UserDTO userDTO = userService.getUserDTOById(id);
            return ResponseEntity.ok(ApiResponse.success("Status updated", userDTO));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @PutMapping("/{id}/online")
    public ResponseEntity<?> setUserOnline(@PathVariable Long id) {
        try {
            userService.setUserOnline(id);
            return ResponseEntity.ok(ApiResponse.success("User set online", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @PutMapping("/{id}/offline")
    public ResponseEntity<?> setUserOffline(@PathVariable Long id) {
        try {
            userService.setUserOffline(id);
            return ResponseEntity.ok(ApiResponse.success("User set offline", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }
}
