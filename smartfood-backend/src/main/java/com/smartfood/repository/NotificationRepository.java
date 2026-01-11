package com.smartfood.repository;

import com.smartfood.model.Notification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    // Get notifications for a specific user & role
    List<Notification> findByTargetRoleAndTargetUserIdOrderByCreatedAtDesc(
            String targetRole,
            Long targetUserId
    );
}
