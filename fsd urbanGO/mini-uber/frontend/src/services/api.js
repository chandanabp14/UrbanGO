import axios from 'axios';

// Since we configured proxy in vite.config.js, we can use relative paths
const api = {
    // Rider Endpoints
    bookRide: async (riderId, start, destination) => {
        try {
            const response = await axios.post('/book-ride', {
                rider_id: riderId,
                start_location_name: start,
                destination_location_name: destination
            });
            return response.data;
        } catch (error) {
            console.error("Error booking ride:", error);
            throw error;
        }
    },

    getRideStatus: async (rideId) => {
        try {
            const response = await axios.get(`/rides/${rideId}/status`);
            return response.data;
        } catch (error) {
            console.error("Error getting ride status:", error);
            throw error;
        }
    },

    subscribeCommute: async (scheduleData) => {
        try {
            const response = await axios.post('/commute/subscribe', scheduleData);
            return response.data;
        } catch (error) {
            console.error("Error subscribing to commute:", error);
            throw error;
        }
    },

    generateDailyRides: async () => {
        try {
            const response = await axios.post('/commute/generate-daily');
            return response.data;
        } catch (error) {
            console.error("Error generating daily rides:", error);
            throw error;
        }
    },

    // Driver Endpoints
    updateDriverStatus: async (driverId, isAvailable) => {
        try {
            const response = await axios.put(`/drivers/${driverId}/status`, {
                is_available: isAvailable
            });
            return response.data;
        } catch (error) {
            console.error("Error updating driver status:", error);
            throw error;
        }
    },

    updateDriverLocation: async (driverId, lat, lon) => {
        try {
            const response = await axios.post(`/drivers/${driverId}/location`, {
                latitude: lat,
                longitude: lon
            });
            return response.data;
        } catch (error) {
            console.error("Error updating driver location:", error);
            throw error;
        }
    },

    // Driver Ride Management
    getDriverRides: async (driverId) => {
        try {
            const response = await axios.get(`/drivers/${driverId}/rides`);
            return response.data;
        } catch (error) {
            console.error("Error getting driver rides:", error);
            throw error;
        }
    },

    updateRideStatus: async (rideId, status) => {
        try {
            const response = await axios.put(`/rides/${rideId}/status`, {
                status: status
            });
            return response.data;
        } catch (error) {
            console.error("Error updating ride status:", error);
            throw error;
        }
    }
};

export default api;
