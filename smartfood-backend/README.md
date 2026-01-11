# Smart Food Donation & Rescue System - Backend

## Overview
Spring Boot REST API backend for the Smart Food Donation & Rescue System. This backend handles donations, receiver requests, notifications, and admin statistics.

## Prerequisites
- Java 17 or higher
- Maven 3.6+
- MySQL 8.0+

## Setup Instructions

### 1. Database Setup
1. Create a MySQL database:
```sql
CREATE DATABASE smartfood_db1;
```

2. Update database credentials in `src/main/resources/application.properties`:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/smartfood_db1
spring.datasource.username=root
spring.datasource.password=your_password
```

### 2. Run the Application
```bash
# Using Maven wrapper
./mvnw spring-boot:run

# Or using Maven directly
mvn spring-boot:run
```

The backend will start on `http://localhost:8080`

## API Endpoints

### Donor Endpoints
- `POST /api/donor/donations` - Create a donation
- `GET /api/donor/donations` - Get donor's donations

### Receiver Endpoints
- `GET /api/receiver/donations/available` - Get available donations
- `GET /api/receiver/donations/active` - Get active donation
- `GET /api/receiver/donations/history` - Get collection history
- `PUT /api/receiver/donations/{id}/accept` - Accept a donation
- `PUT /api/receiver/donations/{id}/collect` - Mark donation as collected
- `POST /api/receiver/requests` - Create a food request
- `GET /api/receiver/requests` - Get receiver's requests
- `GET /api/receiver/requests/public` - Get all public requests

### Admin Endpoints
- `GET /api/admin/stats` - Get statistics
- `GET /api/admin/activity` - Get donation activity

### Notification Endpoints
- `GET /api/notifications/donor` - Get donor notifications
- `GET /api/notifications/receiver` - Get receiver notifications
- `PUT /api/notifications/{id}/read` - Mark notification as read

### User Endpoints
- `GET /api/users/{id}` - Get user by ID
- `PUT /api/users/{id}/location` - Update user location

## Database Reset

To reset the database:
1. Drop and recreate the database:
```sql
DROP DATABASE smartfood_db1;
CREATE DATABASE smartfood_db1;
```

2. Restart the application. Hibernate will automatically create tables with `spring.jpa.hibernate.ddl-auto=update`

## Technology Stack
- Spring Boot 3.5.9
- Spring Data JPA
- MySQL Connector
- Java 17

## Notes
- The application uses JPA with `ddl-auto=update` for automatic schema management
- User IDs are currently hardcoded (1 for donor, 1 for receiver) - this can be enhanced with proper authentication
- CORS is enabled for `http://localhost:3000` (frontend)








