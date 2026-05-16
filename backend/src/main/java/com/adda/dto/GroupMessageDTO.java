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
public class GroupMessageDTO {
    private Long id;
    private Long groupId;
    private Long senderId;
    private String senderName;
    private String message;
    private String messageType;
    private String fileUrl;
    private String fileName;
    private LocalDateTime createdAt;
}
