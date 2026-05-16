package com.adda.controller;

import com.adda.dto.ApiResponse;
import com.adda.dto.ChatDTO;
import com.adda.dto.ChatMessageRequest;
import com.adda.entity.Chat;
import com.adda.service.ChatService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/chats")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class ChatController {

    @Autowired
    private ChatService chatService;

    @PostMapping
    public ResponseEntity<?> sendMessage(@RequestBody ChatMessageRequest request) {
        try {
            Chat chat = chatService.saveChat(
                    request.getSenderId(),
                    request.getReceiverId(),
                    request.getMessage(),
                    request.getMessageType(),
                    request.getFileUrl(),
                    request.getFileName()
            );
            ChatDTO chatDTO = ChatDTO.builder()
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
            return ResponseEntity.ok(ApiResponse.success("Message sent", chatDTO));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/{userId1}/{userId2}")
    public ResponseEntity<?> getChatHistory(@PathVariable Long userId1, @PathVariable Long userId2) {
        try {
            List<ChatDTO> chats = chatService.getChatHistory(userId1, userId2);
            return ResponseEntity.ok(ApiResponse.success("Chat history fetched", chats));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @PutMapping("/{chatId}/read")
    public ResponseEntity<?> markMessageAsRead(@PathVariable Long chatId) {
        try {
            chatService.markMessageAsRead(chatId);
            return ResponseEntity.ok(ApiResponse.success("Message marked as read", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/{userId}/unread-count/{senderId}")
    public ResponseEntity<?> getUnreadMessageCount(@PathVariable Long userId, @PathVariable Long senderId) {
        try {
            long count = chatService.getUnreadMessageCount(userId, senderId);
            return ResponseEntity.ok(ApiResponse.success("Unread count fetched", count));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/{userId}/total-unread")
    public ResponseEntity<?> getTotalUnreadMessageCount(@PathVariable Long userId) {
        try {
            long count = chatService.getTotalUnreadMessageCount(userId);
            return ResponseEntity.ok(ApiResponse.success("Total unread count fetched", count));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }
}
