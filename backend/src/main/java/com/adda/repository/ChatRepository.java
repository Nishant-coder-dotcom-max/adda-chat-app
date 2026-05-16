package com.adda.repository;

import com.adda.entity.Chat;
import com.adda.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ChatRepository extends JpaRepository<Chat, Long> {
    List<Chat> findBySenderAndReceiverOrReceiverAndSenderOrderByCreatedAtAsc(
            User sender, User receiver, User receiver2, User sender2);

    List<Chat> findBySenderAndReceiver(User sender, User receiver);

    List<Chat> findByReceiverAndIsSeenFalseOrderByCreatedAtDesc(User receiver);

    @Query("SELECT DISTINCT CASE WHEN c.sender.id = :userId THEN c.receiver ELSE c.sender END " +
            "FROM Chat c WHERE c.sender.id = :userId OR c.receiver.id = :userId ORDER BY c.createdAt DESC")
    List<User> findChatPartnersForUser(@Param("userId") Long userId);

    List<Chat> findByIdInOrderByCreatedAtDesc(List<Long> ids);
}
