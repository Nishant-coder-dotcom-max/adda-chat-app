package com.adda.repository;

import com.adda.entity.Group;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface GroupRepository extends JpaRepository<Group, Long> {
    List<Group> findByCreatedByIdOrderByCreatedAtDesc(Long userId);
    List<Group> findByGroupNameContainingIgnoreCase(String groupName);
}
