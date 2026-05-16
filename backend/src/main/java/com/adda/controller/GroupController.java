package com.adda.controller;

import com.adda.dto.ApiResponse;
import com.adda.dto.CreateGroupRequest;
import com.adda.dto.GroupDTO;
import com.adda.dto.UserDTO;
import com.adda.entity.Group;
import com.adda.entity.User;
import com.adda.service.GroupService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/groups")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class GroupController {

    @Autowired
    private GroupService groupService;

    @PostMapping
    public ResponseEntity<?> createGroup(@RequestBody CreateGroupRequest request) {
        try {
            // To be obtained from authentication context
            Group group = groupService.createGroup(request.getGroupName(), request.getDescription(), 1L);
            GroupDTO groupDTO = groupService.getGroupDTOById(group.getId());
            return ResponseEntity.ok(ApiResponse.success("Group created successfully", groupDTO));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getGroupById(@PathVariable Long id) {
        try {
            GroupDTO group = groupService.getGroupDTOById(id);
            return ResponseEntity.ok(ApiResponse.success("Group fetched", group));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getUserGroups(@PathVariable Long userId) {
        try {
            List<GroupDTO> groups = groupService.getUserGroups(userId);
            return ResponseEntity.ok(ApiResponse.success("User groups fetched", groups));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/{groupId}/members")
    public ResponseEntity<?> getGroupMembers(@PathVariable Long groupId) {
        try {
            List<User> members = groupService.getGroupMembers(groupId);
            List<UserDTO> memberDTOs = members.stream()
                    .map(user -> UserDTO.builder()
                            .id(user.getId())
                            .fullName(user.getFullName())
                            .email(user.getEmail())
                            .isOnline(user.getIsOnline())
                            .build())
                    .collect(Collectors.toList());
            return ResponseEntity.ok(ApiResponse.success("Group members fetched", memberDTOs));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @PostMapping("/{groupId}/members/{userId}")
    public ResponseEntity<?> addMemberToGroup(@PathVariable Long groupId, @PathVariable Long userId) {
        try {
            groupService.addMemberToGroup(groupId, userId);
            return ResponseEntity.ok(ApiResponse.success("Member added to group", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @DeleteMapping("/{groupId}/members/{userId}")
    public ResponseEntity<?> removeMemberFromGroup(@PathVariable Long groupId, @PathVariable Long userId) {
        try {
            groupService.removeMemberFromGroup(groupId, userId);
            return ResponseEntity.ok(ApiResponse.success("Member removed from group", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/search/{term}")
    public ResponseEntity<?> searchGroups(@PathVariable String term) {
        try {
            List<GroupDTO> groups = groupService.searchGroups(term);
            return ResponseEntity.ok(ApiResponse.success("Search results", groups));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }
}
