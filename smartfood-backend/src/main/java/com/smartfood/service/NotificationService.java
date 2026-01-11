package com.smartfood.service;

import com.smartfood.model.Notification;
import com.smartfood.repository.NotificationRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    // ===================== CREATE NOTIFICATION =====================

    public Notification createNotification(
            String targetRole,
            Long targetUserId,
            String message
    ) {
        Notification notification = new Notification();
        notification.setTargetRole(targetRole);
        notification.setTargetUserId(targetUserId);
        notification.setMessage(message);
        notification.setReadFlag(false);
        return notificationRepository.save(notification);
    }

    // ===================== FETCH NOTIFICATIONS =====================

    public List<Notification> getNotifications(String role, Long userId) {
        return notificationRepository
                .findByTargetRoleAndTargetUserIdOrderByCreatedAtDesc(role, userId);
    }

    // ===================== MARK AS READ =====================

    public void markAsRead(Long notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Notification not found"));

        notification.setReadFlag(true);
        notificationRepository.save(notification);
    }
}
