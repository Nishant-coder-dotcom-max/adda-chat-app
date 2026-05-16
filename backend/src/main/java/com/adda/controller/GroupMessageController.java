package com.adda.controller;

import com.adda.dto.ApiResponse;
import com.adda.dto.GroupMessageDTO;
import com.adda.dto.GroupMessageRequest;
import com.adda.service.GroupMessageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/group-messages")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class GroupMessageController {

    @Autowired
    private GroupMessageService groupMessageService;

    @PostMapping
    public ResponseEntity<?> sendGroupMessage(@RequestBody GroupMessageRequest request) {
        try {
            // Sender ID to be obtained from authentication context
            groupMessageService.saveGroupMessage(
                    request.getGroupId(),
                    1L, // Placeholder for sender ID
                    request.getMessage(),
                    request.getMessageType(),
                    request.getFileUrl(),
                    request.getFileName()
            );
            return ResponseEntity.ok(ApiResponse.success("Message sent", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/{groupId}")
    public ResponseEntity<?> getGroupMessages(@PathVariable Long groupId) {
        try {
            List<GroupMessageDTO> messages = groupMessageService.getGroupMessages(groupId);
            return ResponseEntity.ok(ApiResponse.success("Group messages fetched", messages));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @DeleteMapping("/{messageId}")
    public ResponseEntity<?> deleteGroupMessage(@PathVariable Long messageId) {
        try {
            groupMessageService.deleteGroupMessage(messageId);
            return ResponseEntity.ok(ApiResponse.success("Message deleted", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }
}
