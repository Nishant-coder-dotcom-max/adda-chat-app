package com.adda.service;

import com.adda.dto.AuthResponse;
import com.adda.dto.LoginRequest;
import com.adda.dto.RegisterRequest;
import com.adda.entity.User;
import com.adda.security.JwtTokenProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    @Autowired
    private UserService userService;

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    @Autowired
    private AuthenticationManager authenticationManager;

    public AuthResponse register(RegisterRequest request) {
        if (userService.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already registered");
        }

        User user = userService.createUser(
                request.getFullName(),
                request.getEmail(),
                request.getPassword()
        );

        String token = jwtTokenProvider.generateTokenFromUsername(user.getEmail());

        return AuthResponse.builder()
                .token(token)
                .id(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .build();
    }

    public AuthResponse login(LoginRequest request) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            request.getEmail(),
                            request.getPassword()
                    )
            );

            String token = jwtTokenProvider.generateToken(authentication);
            User user = userService.getUserByEmail(request.getEmail());

            return AuthResponse.builder()
                    .token(token)
                    .id(user.getId())
                    .fullName(user.getFullName())
                    .email(user.getEmail())
                    .build();
        } catch (AuthenticationException ex) {
            throw new RuntimeException("Invalid email or password");
        }
    }
}
