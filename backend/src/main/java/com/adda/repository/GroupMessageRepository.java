package com.adda.repository;

import com.adda.entity.GroupMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface GroupMessageRepository extends JpaRepository<GroupMessage, Long> {
    List<GroupMessage> findByGroupIdOrderByCreatedAtDesc(Long groupId);
    List<GroupMessage> findByGroupIdOrderByCreatedAtAsc(Long groupId);
    long countByGroupId(Long groupId);
}
