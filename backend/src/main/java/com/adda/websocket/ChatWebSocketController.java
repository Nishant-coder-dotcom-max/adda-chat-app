package com.adda.websocket;

import com.adda.dto.ChatMessageRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

@Controller
public class ChatWebSocketController {

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @MessageMapping("/chat")
    public void sendMessage(@Payload ChatMessageRequest message) {
        try {
            // Send to specific user
            messagingTemplate.convertAndSend(
                    "/topic/messages." + message.getReceiverId(),
                    message
            );

            // Send acknowledgment to sender
            messagingTemplate.convertAndSend(
                    "/topic/messages." + message.getSenderId(),
                    message
            );
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    @MessageMapping("/typing")
    public void typingIndicator(@Payload TypingIndicator indicator) {
        messagingTemplate.convertAndSend(
                "/topic/typing." + indicator.getReceiverId(),
                indicator
        );
    }

    @MessageMapping("/online")
    public void userOnline(@Payload UserStatusUpdate status) {
        messagingTemplate.convertAndSend(
                "/topic/online-status",
                status
        );
    }

    @MessageMapping("/call")
    public void handleCallSignal(@Payload CallSignal signal) {
        if (signal.getToUserId() == null) {
            return;
        }

        messagingTemplate.convertAndSend(
                "/topic/calls." + signal.getToUserId(),
                signal
        );
    }
}
