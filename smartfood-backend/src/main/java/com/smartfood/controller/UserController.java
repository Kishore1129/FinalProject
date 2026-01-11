package com.smartfood.controller;

import com.smartfood.model.User;
import com.smartfood.repository.UserRepository;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "http://localhost:3000")
public class UserController {

    private final UserRepository userRepository;

    public UserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // Update receiver location
    @PutMapping("/{id}/location")
    public User updateLocation(
            @PathVariable Long id,
            @RequestParam Double latitude,
            @RequestParam Double longitude
    ) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        user.setLatitude(latitude);
        user.setLongitude(longitude);
        return userRepository.save(user);
    }

    // Get user by ID
    @GetMapping("/{id}")
    public User getUser(@PathVariable Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    // Get all users (for admin or testing)
    @GetMapping
    public Map<String, Object> getAllUsers() {
        Map<String, Object> response = new HashMap<>();
        response.put("users", userRepository.findAll());
        return response;
    }

    // Initialize demo receiver user (for testing/demo purposes)
    // Note: Both donor and receiver use ID 1 in demo, but they should be separate users
    // This creates receiver user if it doesn't exist
    @PostMapping("/init-receiver")
    public Map<String, Object> initializeReceiver() {
        Map<String, Object> response = new HashMap<>();
        
        // Check if receiver user exists (by role or ID 1)
        User existingReceiver = userRepository.findById(1L).orElse(null);
        if (existingReceiver == null || existingReceiver.getRole() != com.smartfood.model.Role.RECEIVER) {
            // Create or update receiver user
            User receiver = existingReceiver != null ? existingReceiver : new User();
            receiver.setName("Demo Receiver");
            receiver.setEmail("receiver@demo.com");
            receiver.setPassword("demo");
            receiver.setRole(com.smartfood.model.Role.RECEIVER);
            userRepository.save(receiver);
            response.put("receiverCreated", true);
            response.put("receiverId", receiver.getId());
        } else {
            response.put("receiverCreated", false);
            response.put("receiverId", existingReceiver.getId());
        }
        
        response.put("message", "Receiver user ready");
        return response;
    }
}


