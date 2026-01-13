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



    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    // ===================== GET NOTIFICATIONS =====================

    @GetMapping("/donor")
    public List<Notification> getDonorNotifications(@RequestParam Long userId) {
        return notificationService.getNotifications("DONOR", userId);
    }

    @GetMapping("/receiver")
    public List<Notification> getReceiverNotifications(@RequestParam Long userId) {
        return notificationService.getNotifications("RECEIVER", userId);
    }

    // ===================== MARK AS READ =====================

    @PutMapping("/{id}/read")
    public void markAsRead(@PathVariable Long id) {
        notificationService.markAsRead(id);
    }
}
