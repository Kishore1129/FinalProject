package com.smartfood.service;

import org.springframework.stereotype.Service;

/**
 * Service for calculating geographical distances using the Haversine formula.
 * This service provides distance calculations between two geographic coordinates
 * on the Earth's surface, which is essential for matching donations with receivers
 * based on proximity.
 */
@Service
public class DistanceService {

    /**
     * Earth's radius in kilometers (mean radius).
     */
    private static final double EARTH_RADIUS_KM = 6371.0;

    /**
     * Calculates the distance between two geographic coordinates using the Haversine formula.
     * 
     * The Haversine formula determines the great-circle distance between two points
     * on a sphere given their longitudes and latitudes. This is the shortest distance
     * over the Earth's surface, ignoring terrain and obstacles.
     * 
     * @param lat1 Latitude of the first point in decimal degrees
     * @param lon1 Longitude of the first point in decimal degrees
     * @param lat2 Latitude of the second point in decimal degrees
     * @param lon2 Longitude of the second point in decimal degrees
     * @return Distance in kilometers between the two points
     * @throws IllegalArgumentException if any coordinate is null or invalid
     */
    public double calculateDistanceInKm(Double lat1, Double lon1, Double lat2, Double lon2) {
        if (lat1 == null || lon1 == null || lat2 == null || lon2 == null) {
            throw new IllegalArgumentException("All coordinates must be non-null");
        }

        // Convert degrees to radians
        double lat1Rad = Math.toRadians(lat1);
        double lat2Rad = Math.toRadians(lat2);
        double deltaLatRad = Math.toRadians(lat2 - lat1);
        double deltaLonRad = Math.toRadians(lon2 - lon1);

        // Haversine formula
        double a = Math.sin(deltaLatRad / 2) * Math.sin(deltaLatRad / 2) +
                   Math.cos(lat1Rad) * Math.cos(lat2Rad) *
                   Math.sin(deltaLonRad / 2) * Math.sin(deltaLonRad / 2);

        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        return EARTH_RADIUS_KM * c;
    }
}




