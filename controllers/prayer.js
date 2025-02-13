const moment = require("moment");
const axios = require("axios");

/* const prayerTimeLocation =  async (req, res) => {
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
};


// Get prayer times by city (Saudi Arabia)
const paryerTimeCity =  async (req, res) => {
    const { city } = req.params;

    try {
        const response = await axios.get(`https://api.aladhan.com/v1/timingsByCity`, {
            params: {
                city: city,
                country: "Saudi Arabia",
                method: 4, // Umm al-Qura Calculation Method
            },
        });

        //console.log(response.data);    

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