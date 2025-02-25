const moment = require("moment");
const axios = require("axios");

/* 
const prayerTimeLocation =  async (req, res) => {
    const { latitude, longitude } = req.query;

    if (!latitude || !longitude) {
        return res.status(400).json({ error: "Latitude and longitude are required" });
    }

    try {
        const prayerTimes = [];
        const today = moment();

        for (let i = 0; i < 14; i++) {
            const date = today.clone().add(i, "days").format("DD-MM-YYYY");

            const response = await axios.get(`https://api.aladhan.com/v1/timingsByCity`, {
                params: {
                    city: "Riyadh",  // Replace with dynamic city if needed
                    country: "Saudi Arabia",
                    method: 4,
                    date: date,
                },
            });

            prayerTimes.push({
                date: date,
                timings: response.data.data.timings,
            });
        }

        res.json({ location: { latitude, longitude }, prayerTimes });

    } catch (error) {
        res.status(500).json({ error: "Failed to fetch prayer times" });
    }
};
 */

/* 
const prayerTimeLocation = async (req, res) => {
    const { latitude, longitude } = req.query;

    if (!latitude || !longitude) {
        return res.status(400).json({ error: "Latitude and longitude are required" });
    }

    try {
        const today = moment();
        const dates = Array.from({ length: 14 }, (_, i) => today.clone().add(i, "days").format("DD-MM-YYYY"));

        const apiRequests = dates.map(date =>
            axios.get("https://api.aladhan.com/v1/timingsByCity", {
                params: {
                    city: "Riyadh", // Replace with dynamic city if needed
                    country: "Saudi Arabia",
                    method: 4,
                    date: date,
                },
            }).then(response => ({
                date,
                timings: response.data.data.timings,
            }))
        );

        const prayerTimes = await Promise.all(apiRequests);

        res.json({ location: { latitude, longitude }, prayerTimes });

    } catch (error) {
        res.status(500).json({ error: "Failed to fetch prayer times" });
    }
}; */


// create redis caching with cron job every 24 hours! for avoiding error faild //


// Express route handler to fetch prayer times
const prayerTimeLocation = async (req, res) => {
    try {
        // Extract query parameters from request
        const { latitude, longitude, method = 8, timezone } = req.query;

        // Validate inputs
        if (!latitude || isNaN(latitude) || latitude < -90 || latitude > 90) {
            return res.status(400).json({ error: 'Invalid latitude' });
        }
        if (!longitude || isNaN(longitude) || longitude < -180 || longitude > 180) {
            return res.status(400).json({ error: 'Invalid longitude' });
        }
        if (isNaN(method) || method < 0) {
            return res.status(400).json({ error: 'Invalid calculation method' });
        }

        // Fetch prayer times for the next 14 days
        const prayerTimes = [];
        const today = moment().tz(timezone || 'UTC'); // Default to UTC if no timezone provided

        for (let i = 0; i < 14; i++) {
            const date = today.clone().add(i, 'days').format('YYYY-MM-DD');
            const timings = await getPrayerTimesForDate(latitude, longitude, method, date);

            prayerTimes.push({
                date: date,
                timings: timings,
            });
        }

        // Send response with prayer times
        res.json({
            location: {
                latitude: parseFloat(latitude),
                longitude: parseFloat(longitude),
                //timezone: timezone || 'UTC',
            },
            prayerTimes: prayerTimes,
        });
    } catch (error) {
        console.error('Error fetching prayer times:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// Function to fetch prayer times for a specific date using Aladhan API
const getPrayerTimesForDate = async (latitude, longitude, method, date) => {
    try {
        const response = await axios.get(`https://api.aladhan.com/v1/timings/${date}`, {
            params: {
                latitude: latitude,
                longitude: longitude,
                method: method,
            },
        });

        return response.data.data.timings;
    } catch (error) {
        console.error('Error fetching prayer times for date:', error);
        throw error;
    }
}; 

// Get prayer times by city (Saudi Arabia)
const paryerTimeCity = async (req, res) => {
    const { city } = req.params;

    try {
        const response = await axios.get(`https://api.aladhan.com/v1/timingsByCity`, {
            params: {
                city: city,
                country: "Saudi Arabia",
                method: 4, // Umm al-Qura Calculation Method
            },
        });

        res.json({
            city,
            prayerTimes: response.data.data.timings,
            hijriDate: response.data.data.date.hijri,
        });

    } catch (error) {
        res.status(500).json({ error: "Failed to fetch prayer times" });
    }

};

// In-memory storage for prayer times and expiration timestamp
let prayerTimesData = {
    data: null,
    expirationTimestamp: null,  // Stores when the prayer times should expire (14 days from now)
};

// Helper function to check if the prayer times are still valid (within the next 14 days)
function isValidPrayerTimes() {
    if (!prayerTimesData.expirationTimestamp) {
        console.log("No prayer times stored, fetching new data.");
        return false;  // If no expiration timestamp is stored, we need to fetch new data
    }

    const now = Date.now();
    return now < prayerTimesData.expirationTimestamp;  // Check if the current time is before expiration
}

// Route to get prayer times for a location
const prayerTimeForTwoNextWeek = async (req, res) => {
    const { latitude, longitude } = req.query;

    if (!latitude || !longitude) {
        return res.status(400).json({ error: "Latitude and longitude required" });
    }

    try {
        // Check if the prayer times are still valid (within the next 14 days)
        if (!isValidPrayerTimes()) {
            console.log("Prayer times expired or not yet fetched. Fetching new data...");

            const response = await axios.get(`https://api.aladhan.com/v1/timings`, {
                params: { latitude, longitude, method: 4 },
            });

            // Store the fetched prayer times and set the expiration timestamp (14 days from now)
            prayerTimesData.data = response.data.data.timings;
            prayerTimesData.expirationTimestamp = Date.now() + (14 * 24 * 60 * 60 * 1000);  // Set expiration for 14 days from now

            console.log("Prayer times fetched and stored for the next 14 days.");
        } else {
            console.log("Returning valid cached prayer times.");
        }

        // Send the stored (valid) or freshly fetched prayer times
        res.json(prayerTimesData.data);
    } catch (error) {
        console.error("Error fetching prayer times:", error);
        res.status(500).json({ error: "Failed to fetch prayer times" });
    }
};


module.exports = {
    prayerTimeLocation,
    paryerTimeCity,
    prayerTimeForTwoNextWeek,
}