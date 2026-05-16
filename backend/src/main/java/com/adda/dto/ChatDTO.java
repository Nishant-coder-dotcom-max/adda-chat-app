package com.adda.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ChatDTO {
    private Long id;
    private Long senderId;
    private String senderName;
    private Long receiverId;
    private String message;
    private String messageType;
    private Boolean isSeen;
    private Boolean isDelivered;
    private String fileUrl;
    private String fileName;
    private LocalDateTime createdAt;
}
