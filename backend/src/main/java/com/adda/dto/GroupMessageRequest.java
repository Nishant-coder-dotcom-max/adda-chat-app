package com.adda.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GroupMessageRequest {
    private String message;
    private String messageType; // TEXT, IMAGE, FILE, EMOJI
    private Long groupId;
    private String fileUrl;
    private String fileName;
}
