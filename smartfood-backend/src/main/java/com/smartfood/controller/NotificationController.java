package com.smartfood.controller;

import com.smartfood.model.Notification;
import com.smartfood.service.NotificationService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "http://localhost:3000")
public class NotificationController {

    private final NotificationService notificationService;

    // TEMP user IDs until authentication is added
    private static final Long DONOR_ID = 1L;
    private static final Long RECEIVER_ID = 1L;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    // ===================== GET NOTIFICATIONS =====================

    @GetMapping("/donor")
    public List<Notification> getDonorNotifications() {
        return notificationService.getNotifications("DONOR", DONOR_ID);
    }

    @GetMapping("/receiver")
    public List<Notification> getReceiverNotifications() {
        return notificationService.getNotifications("RECEIVER", RECEIVER_ID);
    }

    // ===================== MARK AS READ =====================

    @PutMapping("/{id}/read")
    public void markAsRead(@PathVariable Long id) {
        notificationService.markAsRead(id);
    }
}
