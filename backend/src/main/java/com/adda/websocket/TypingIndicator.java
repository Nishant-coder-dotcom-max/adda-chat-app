package com.adda.websocket;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TypingIndicator {
    private Long senderId;
    private String senderName;
    private Long receiverId;
    private Boolean isTyping;
}
