# Smart Food Donation & Rescue System - Frontend

## Overview
React.js frontend application for the Smart Food Donation & Rescue System. Features glassmorphism UI, Leaflet maps, and role-based dashboards.

## Prerequisites
- Node.js 16+ and npm
- Backend server running on `http://localhost:8080`

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm start
```

The frontend will start on `http://localhost:3000`

## Project Structure

```
src/
├── components/
│   ├── admin/          # Admin dashboard components
│   ├── common/         # Shared components (Sidebar, MapView, etc.)
│   ├── donor/          # Donor-specific components
│   └── receiver/       # Receiver-specific components
├── context/            # React Context (UserContext)
├── pages/              # Main page components
├── services/           # API service layer
└── styles/             # CSS files (glassmorphism, theme)
```

## Features

### Donor Dashboard
- Donate food with GPS location capture
- View my donations with status badges
- View receiver requests
- Real-time notifications

### Receiver Dashboard
- View available donations
- Accept donations (with location capture)
- View active donation with map and distance
- Mark donations as collected
- Create and manage food requests
- View collection history

### Admin Dashboard
- View statistics (today/month/year donations)
- Status breakdown (Pending/Accepted/Collected)
- Recent donation activity

## Technology Stack
- React 19.2.3
- Bootstrap 5.3.8
- Leaflet & React-Leaflet (for maps)
- Custom Glassmorphism CSS

## Key Components

### API Service (`services/api.js`)
Centralized API service with error handling for all backend calls.

### User Context (`context/UserContext.jsx`)
Manages current user state (id, role, location) across the application.

### Map Component (`components/common/MapView.jsx`)
Displays donor and receiver locations using Leaflet and OpenStreetMap.

## Notes
- The app uses localStorage for user session management
- GPS location is captured using browser's Geolocation API
- Maps use OpenStreetMap (free, no API key required)
- All API calls are made to `http://localhost:8080/api`

## Building for Production
```bash
npm run build
```

This creates an optimized production build in the `build/` folder.
