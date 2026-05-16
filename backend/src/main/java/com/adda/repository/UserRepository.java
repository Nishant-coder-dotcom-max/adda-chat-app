package com.adda.repository;

import com.adda.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;
import java.util.List;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    List<User> findByIsOnlineTrue();
    List<User> findByFullNameContainingIgnoreCase(String fullName);
}
