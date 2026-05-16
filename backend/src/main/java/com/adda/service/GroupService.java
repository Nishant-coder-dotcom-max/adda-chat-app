package com.adda.service;

import com.adda.dto.GroupDTO;
import com.adda.entity.Group;
import com.adda.entity.GroupMember;
import com.adda.entity.User;
import com.adda.repository.GroupRepository;
import com.adda.repository.GroupMemberRepository;
import com.adda.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import jakarta.transaction.Transactional;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class GroupService {

    @Autowired
    private GroupRepository groupRepository;

    @Autowired
    private GroupMemberRepository groupMemberRepository;

    @Autowired
    private UserRepository userRepository;

    public Group createGroup(String groupName, String description, Long createdBy) {
        User creator = userRepository.findById(createdBy)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Group group = Group.builder()
                .groupName(groupName)
                .description(description)
                .createdBy(creator)
                .createdAt(LocalDateTime.now())
                .build();

        Group savedGroup = groupRepository.save(group);

        // Add creator to group members
        GroupMember groupMember = GroupMember.builder()
                .group(savedGroup)
                .user(creator)
                .joinedAt(LocalDateTime.now())
                .build();
        groupMemberRepository.save(groupMember);

        return savedGroup;
    }

    public Group getGroupById(Long id) {
        return groupRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Group not found with id: " + id));
    }

    public GroupDTO getGroupDTOById(Long id) {
        Group group = getGroupById(id);
        long memberCount = groupMemberRepository.countByGroupId(id);
        return convertToDTO(group, (int) memberCount);
    }

    public List<GroupDTO> getUserGroups(Long userId) {
        List<GroupMember> members = groupMemberRepository.findByUserId(userId);
        return members.stream()
                .map(gm -> {
                    long memberCount = groupMemberRepository.countByGroupId(gm.getGroup().getId());
                    return convertToDTO(gm.getGroup(), (int) memberCount);
                })
                .collect(Collectors.toList());
    }

    public List<User> getGroupMembers(Long groupId) {
        List<GroupMember> members = groupMemberRepository.findByGroupId(groupId);
        return members.stream()
                .map(GroupMember::getUser)
                .collect(Collectors.toList());
    }

    public void addMemberToGroup(Long groupId, Long userId) {
        Group group = getGroupById(groupId);
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Check if user is already a member
        if (groupMemberRepository.findByGroupIdAndUserId(groupId, userId).isEmpty()) {
            GroupMember groupMember = GroupMember.builder()
                    .group(group)
                    .user(user)
                    .joinedAt(LocalDateTime.now())
                    .build();
            groupMemberRepository.save(groupMember);
        }
    }

    public void removeMemberFromGroup(Long groupId, Long userId) {
        groupMemberRepository.findByGroupIdAndUserId(groupId, userId)
                .ifPresent(groupMemberRepository::delete);
    }

    public Group updateGroupInfo(Long groupId, String groupName, String description, String groupImageUrl) {
        Group group = getGroupById(groupId);
        if (groupName != null) {
            group.setGroupName(groupName);
        }
        if (description != null) {
            group.setDescription(description);
        }
        if (groupImageUrl != null) {
            group.setGroupImageUrl(groupImageUrl);
        }
        return groupRepository.save(group);
    }

    public List<GroupDTO> searchGroups(String searchTerm) {
        List<Group> groups = groupRepository.findByGroupNameContainingIgnoreCase(searchTerm);
        return groups.stream()
                .map(group -> {
                    long memberCount = groupMemberRepository.countByGroupId(group.getId());
                    return convertToDTO(group, (int) memberCount);
                })
                .collect(Collectors.toList());
    }

    private GroupDTO convertToDTO(Group group, int memberCount) {
        return GroupDTO.builder()
                .id(group.getId())
                .groupName(group.getGroupName())
                .groupImageUrl(group.getGroupImageUrl())
                .description(group.getDescription())
                .createdBy(group.getCreatedBy().getId())
                .createdByName(group.getCreatedBy().getFullName())
                .memberCount(memberCount)
                .createdAt(group.getCreatedAt())
                .build();
    }
}
