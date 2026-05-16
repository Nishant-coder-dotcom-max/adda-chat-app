package com.adda.service;

import com.adda.dto.ChatDTO;
import com.adda.entity.Chat;
import com.adda.entity.User;
import com.adda.repository.ChatRepository;
import com.adda.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import jakarta.transaction.Transactional;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class ChatService {

    @Autowired
    private ChatRepository chatRepository;

    @Autowired
    private UserRepository userRepository;

    public Chat saveChat(Long senderId, Long receiverId, String message, String messageType, 
                         String fileUrl, String fileName) {
        User sender = userRepository.findById(senderId)
                .orElseThrow(() -> new RuntimeException("Sender not found"));
        User receiver = userRepository.findById(receiverId)
                .orElseThrow(() -> new RuntimeException("Receiver not found"));

        Chat chat = Chat.builder()
                .sender(sender)
                .receiver(receiver)
                .message(message)
                .messageType(messageType)
                .fileUrl(fileUrl)
                .fileName(fileName)
                .isSeen(false)
                .isDelivered(true)
                .build();

        return chatRepository.save(chat);
    }

    public List<ChatDTO> getChatHistory(Long userId1, Long userId2) {
        User user1 = userRepository.findById(userId1)
                .orElseThrow(() -> new RuntimeException("User not found"));
        User user2 = userRepository.findById(userId2)
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<Chat> chats = chatRepository.findBySenderAndReceiverOrReceiverAndSenderOrderByCreatedAtAsc(
                user1, user2, user1, user2);

        return chats.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<User> getChatPartnersForUser(Long userId) {
        return chatRepository.findChatPartnersForUser(userId);
    }

    public Chat markMessageAsRead(Long chatId) {
        Chat chat = chatRepository.findById(chatId)
                .orElseThrow(() -> new RuntimeException("Chat not found"));
        chat.setIsSeen(true);
        return chatRepository.save(chat);
    }

    public void markAllMessagesAsReadForReceiver(Long receiverId, Long senderId) {
        User receiver = userRepository.findById(receiverId)
                .orElseThrow(() -> new RuntimeException("Receiver not found"));
        User sender = userRepository.findById(senderId)
                .orElseThrow(() -> new RuntimeException("Sender not found"));

        List<Chat> unreadMessages = chatRepository.findByReceiverAndIsSeenFalseOrderByCreatedAtDesc(receiver);
        for (Chat chat : unreadMessages) {
            if (chat.getSender().getId().equals(senderId)) {
                chat.setIsSeen(true);
                chatRepository.save(chat);
            }
        }
    }

    public long getUnreadMessageCount(Long userId, Long senderId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        User sender = userRepository.findById(senderId)
                .orElseThrow(() -> new RuntimeException("Sender not found"));

        List<Chat> unreadMessages = chatRepository.findByReceiverAndIsSeenFalseOrderByCreatedAtDesc(user);
        return unreadMessages.stream()
                .filter(chat -> chat.getSender().getId().equals(senderId))
                .count();
    }

    public long getTotalUnreadMessageCount(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        List<Chat> unreadMessages = chatRepository.findByReceiverAndIsSeenFalseOrderByCreatedAtDesc(user);
        return unreadMessages.size();
    }

    private ChatDTO convertToDTO(Chat chat) {
        return ChatDTO.builder()
                .id(chat.getId())
                .senderId(chat.getSender().getId())
                .senderName(chat.getSender().getFullName())
                .receiverId(chat.getReceiver().getId())
                .message(chat.getMessage())
                .messageType(chat.getMessageType())
                .isSeen(chat.getIsSeen())
                .isDelivered(chat.getIsDelivered())
                .fileUrl(chat.getFileUrl())
                .fileName(chat.getFileName())
                .createdAt(chat.getCreatedAt())
                .build();
    }
}
