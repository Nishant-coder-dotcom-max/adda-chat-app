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
public class GroupDTO {
    private Long id;
    private String groupName;
    private String groupImageUrl;
    private String description;
    private Long createdBy;
    private String createdByName;
    private Integer memberCount;
    private LocalDateTime createdAt;
}
