package com.adda.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ChatMessageRequest {
    private Long senderId;
    private String message;
    private String messageType; // TEXT, IMAGE, FILE, EMOJI
    private Long receiverId;
    private String fileUrl;
    private String fileName;
}
