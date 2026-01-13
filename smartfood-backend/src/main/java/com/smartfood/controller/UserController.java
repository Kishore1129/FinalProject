package com.smartfood.controller;

import com.smartfood.model.User;
import com.smartfood.repository.UserRepository;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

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

    // Register new user
    @PostMapping("/register")
    public Map<String, Object> registerUser(@RequestBody User userData) {
        Map<String, Object> response = new HashMap<>();
        
        // Validate required fields
        if (userData.getEmail() == null || userData.getPassword() == null) {
            response.put("success", false);
            response.put("message", "Email and password are required");
            return response;
        }
        
        // Check if user with email already exists
        Optional<User> existingUser = userRepository.findByEmail(userData.getEmail());
        if (existingUser.isPresent()) {
            response.put("success", false);
            response.put("message", "User with this email already exists");
            return response;
        }
        
        // Create new user
        User user = new User();
        user.setName(userData.getName());
        user.setEmail(userData.getEmail());
        user.setPassword(userData.getPassword()); // In production, this should be hashed
        user.setRole(userData.getRole());
        user.setOrganizationName(userData.getOrganizationName());
        user.setCreatedAt(java.time.LocalDateTime.now());
        
        User savedUser = userRepository.save(user);
        
        // Return success response with user data
        response.put("success", true);
        response.put("message", "User registered successfully");
        response.put("user", savedUser);
        return response;
    }
    
    // Login user (find by email and password)
    @PostMapping("/login")
    public Map<String, Object> loginUser(@RequestBody Map<String, String> credentials) {
        Map<String, Object> response = new HashMap<>();
        
        String email = credentials.get("email");
        String password = credentials.get("password");
        
        if (email == null || password == null) {
            response.put("success", false);
            response.put("message", "Email and password are required");
            return response;
        }
        
        Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isEmpty()) {
            response.put("success", false);
            response.put("message", "Invalid email or password");
            return response;
        }
        
        User user = userOpt.get();
        // In production, password should be hashed and compared securely
        if (!password.equals(user.getPassword())) {
            response.put("success", false);
            response.put("message", "Invalid email or password");
            return response;
        }
        
        // Return success response with user data
        response.put("success", true);
        response.put("message", "Login successful");
        response.put("user", user);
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


