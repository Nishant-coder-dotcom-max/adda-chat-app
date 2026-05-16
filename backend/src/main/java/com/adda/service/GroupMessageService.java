package com.adda.service;

import com.adda.dto.GroupMessageDTO;
import com.adda.entity.GroupMessage;
import com.adda.entity.Group;
import com.adda.entity.User;
import com.adda.repository.GroupMessageRepository;
import com.adda.repository.GroupRepository;
import com.adda.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import jakarta.transaction.Transactional;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class GroupMessageService {

    @Autowired
    private GroupMessageRepository groupMessageRepository;

    @Autowired
    private GroupRepository groupRepository;

    @Autowired
    private UserRepository userRepository;

    public GroupMessage saveGroupMessage(Long groupId, Long senderId, String message, 
                                         String messageType, String fileUrl, String fileName) {
        Group group = groupRepository.findById(groupId)
                .orElseThrow(() -> new RuntimeException("Group not found"));
        User sender = userRepository.findById(senderId)
                .orElseThrow(() -> new RuntimeException("Sender not found"));

        GroupMessage groupMessage = GroupMessage.builder()
                .group(group)
                .sender(sender)
                .message(message)
                .messageType(messageType)
                .fileUrl(fileUrl)
                .fileName(fileName)
                .build();

        return groupMessageRepository.save(groupMessage);
    }

    public List<GroupMessageDTO> getGroupMessages(Long groupId) {
        List<GroupMessage> messages = groupMessageRepository.findByGroupIdOrderByCreatedAtAsc(groupId);
        return messages.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public GroupMessageDTO getGroupMessageById(Long id) {
        GroupMessage message = groupMessageRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Message not found"));
        return convertToDTO(message);
    }

    public void deleteGroupMessage(Long messageId) {
        groupMessageRepository.deleteById(messageId);
    }

    public long getGroupMessageCount(Long groupId) {
        return groupMessageRepository.countByGroupId(groupId);
    }

    private GroupMessageDTO convertToDTO(GroupMessage message) {
        return GroupMessageDTO.builder()
                .id(message.getId())
                .groupId(message.getGroup().getId())
                .senderId(message.getSender().getId())
                .senderName(message.getSender().getFullName())
                .message(message.getMessage())
                .messageType(message.getMessageType())
                .fileUrl(message.getFileUrl())
                .fileName(message.getFileName())
                .createdAt(message.getCreatedAt())
                .build();
    }
}
