const express = require("express");
const axios = require("axios");
const cors = require("cors");
const sequelize = require('./config/database');
const moment = require("moment");
const app = express();
app.use(cors());
const PORT = 5000;

app.get("/prayer-times/next-14-days", async (req, res) => {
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
});

// Quran.com Base URL for Audio Files
const AUDIO_BASE_URL = "https://verses.quran.com/";

app.get("/quran/page/:pageNumber", async (req, res) => {

    const page = req.params.pageNumber;

    try {
        // Get Quran text
        const textResponse = await axios.get(`https://api.quran.com/api/v4/verses/by_page/${page}?language=en`);

        // Get Audio Files
        const audioResponse = await axios.get(`https://api.quran.com/api/v4/recitations/1/by_page/${page}`);

        // Get images 
        const imageResponse = `https://ia600803.us.archive.org/25/items/ALQURANPERPAGEFORMATPNG/page${page}.png`;

        // Fix audio URLs by appending the base URL
        const fixedAudioFiles = audioResponse.data.audio_files.map(audio => ({
            verse_key: audio.verse_key,
            url: `${AUDIO_BASE_URL}${audio.url}` // Append base URL
        }));

        res.json({
            page: page,
            verses: textResponse.data.verses,
            audio: fixedAudioFiles, // Return fixed audio URLs
            image: imageResponse
        });

    } catch (error) {
        console.error("Error fetching data:", error);
        res.status(500).json({ error: "Error fetching data" });
    }
});

const reciters = [
    { id: 1, name: "AbdulBaset" },
    { id: 2, name: "Al-Sudais" },
    { id: 3, name: "Al-Minshawi" },
    { id: 4, name: "Al-Afasy" },
    { id: 5, name: "Shuraym" }
];


// Get Quran page with text & audio for multiple reciters
app.get("/quran/page-new/:pageNumber", async (req, res) => {
    const page = req.params.pageNumber;

    try {
        const textResponse = await axios.get(`https://api.quran.com/api/v4/verses/by_page/${page}?language=en`);

        // Initialize an empty array to store audio for each reciter
        const allAudioFiles = [];

        // Fetch audio for all reciters
        for (let reciter of reciters) {
            const audioResponse = await axios.get(`https://api.quran.com/api/v4/recitations/${reciter.id}/by_page/${page}`);

            // Map the audio URLs for the current reciter and append to the array
            const audioFiles = audioResponse.data.audio_files.map(audio => ({
                verse_key: audio.verse_key,
                reciter: reciter.name,
                url: `${AUDIO_BASE_URL}${audio.url}`  // Complete the URL
            }));

            allAudioFiles.push(...audioFiles); // Add reciter's audio to the full list
        }

        res.json({
            page: page,
            verses: textResponse.data.verses,
            audio: allAudioFiles  // Return combined audio for all reciters
        });

    } catch (error) {
        console.error("Error fetching data:", error);
        res.status(500).json({ error: "Error fetching data" });
    }
});


// ✅ Get All Juz' (Ajzaa) Information
app.get("/juz/:juzNumber", async (req, res) => {
    const { juzNumber } = req.params;

    try {
        const response = await axios.get(`https://api.alquran.cloud/v1/juz/${juzNumber}`);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch Juz data" });
    }
});

// ✅ Get Ahzab Quarter (Hizb) Information
app.get("/hizb/:hizbNumber", async (req, res) => {
    const { hizbNumber } = req.params;

    try {
        const response = await axios.get("https://api.alquran.cloud/v1/quran/quran-uthmani");
        const allAyahs = response.data.data.surahs.flatMap(surah => surah.ayahs);

        const hizbAyahs = allAyahs.filter(ayah => ayah.hizbQuarter === parseInt(hizbNumber));
        if (hizbAyahs.length === 0) return res.status(404).json({ error: "Hizb not found" });

        res.json({ hizbQuarter: hizbNumber, ayahs: hizbAyahs });
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch Hizb data" });
    }
});

// ✅ Get Ayah Details (By Ayah Number)
app.get("/ayah/:ayahNumber", async (req, res) => {
    const { ayahNumber } = req.params;

    try {
        const response = await axios.get(`https://api.alquran.cloud/v1/ayah/${ayahNumber}`);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch Ayah details" });
    }
});


// Get prayer times by city (Saudi Arabia)
app.get("/prayer-times/:city", async (req, res) => {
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

});

/* 
app.get("/prayer-times/location", async (req, res) => {
    const { latitude, longitude } = req.query;

    if (!latitude || !longitude) {
        return res.status(400).json({ error: "Latitude and longitude required" });
    }

    try {
        const response = await axios.get(`https://api.aladhan.com/v1/timings`, {
            params: { latitude, longitude, method: 4 },
        });

        res.json(response.data.data.timings);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch prayer times" });
    }
});
 */
// In-memory storage for the random Ayah and its timestamp
let randomAyahData = {
    ayah: null,
    timestamp: null
};

// Helper function to get a random Ayah from the Quran API
async function getRandomAyah() {
    const randomPage = Math.floor(Math.random() * 604) + 1; // 604 is the number of pages in the Quran
    const randomVerse = Math.floor(Math.random() * 20) + 1; // Verses range from 1 to 20 per page (on average)

    try {
        // Fetch the random Ayah (Verse) from the Quran API
        const response = await axios.get(`https://api.quran.com/api/v4/verses/by_page/${randomPage}?language=en`);
        const verse = response.data.verses[randomVerse - 1]; // Adjust for 0-based index
        return verse;
    } catch (error) {
        console.error("Error fetching random Ayah:", error);
        return null;
    }
}

// Helper function to check if 24 hours have passed
function has24HoursPassed() {
    if (!randomAyahData.timestamp) return true; // If no timestamp is stored, refresh it

    const now = Date.now();
    const timeDifference = now - randomAyahData.timestamp;
    const hoursPassed = timeDifference / (1000 * 60 * 60); // Convert to hours
    return hoursPassed >= 24;
}

// Route to get the random Ayah
app.get("/random-ayah", async (req, res) => {
    try {
        // Check if the Ayah needs to be refreshed (24 hours have passed)
        if (has24HoursPassed()) {
            const newAyah = await getRandomAyah();
            if (newAyah) {
                // Update the random Ayah and timestamp
                randomAyahData.ayah = newAyah;
                randomAyahData.timestamp = Date.now();
            }
        }

        // Send the random Ayah to the frontend
        res.json({
            ayah: randomAyahData.ayah,
            timestamp: randomAyahData.timestamp
        });
    } catch (error) {
        res.status(500).json({ error: "Error fetching random Ayah" });
    }
});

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
app.get("/prayer-times/location", async (req, res) => {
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
});





app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});


/*
const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();
app.use(cors());

const PORT = process.env.PORT || 5000;

// Quran.com Base URL for Audio Files
const AUDIO_BASE_URL = "https://verses.quran.com/";

app.get("/quran/page/:pageNumber", async (req, res) => {
    const page = req.params.pageNumber;

    try {
        // Get Quran text
        const textResponse = await axios.get(`https://api.quran.com/api/v4/verses/by_page/${page}?language=en`);

        // Get Audio Files
        const audioResponse = await axios.get(`https://api.quran.com/api/v4/recitations/1/by_page/${page}`);

        // Fix audio URLs by appending the base URL
        const fixedAudioFiles = audioResponse.data.audio_files.map(audio => ({
            verse_key: audio.verse_key,
            url: `${AUDIO_BASE_URL}${audio.url}` // Append base URL
        }));

        res.json({
            page: page,
            verses: textResponse.data.verses,
            audio: fixedAudioFiles, // Return fixed audio URLs
        });

    } catch (error) {
        console.error("Error fetching data:", error);
        res.status(500).json({ error: "Error fetching data" });
    }
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});


*/

/*


const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();
app.use(cors());

const PORT = process.env.PORT || 5000;

// Quran.com Base URL for Audio Files
const AUDIO_BASE_URL = "https://verses.quran.com/";

const reciters = [
  { id: 1, name: "AbdulBaset" },
  { id: 2, name: "Al-Sudais" },
  { id: 3, name: "Al-Minshawi" },
  { id: 4, name: "Al-Afasy" },
  { id: 5, name: "Shuraym" }
];

// Get Quran page with text & audio for multiple reciters
app.get("/quran/page/:pageNumber", async (req, res) => {
    const page = req.params.pageNumber;

    try {
        const textResponse = await axios.get(`https://api.quran.com/api/v4/verses/by_page/${page}?language=en`);

        // Initialize an empty array to store audio for each reciter
        const allAudioFiles = [];

        // Fetch audio for all reciters
        for (let reciter of reciters) {
            const audioResponse = await axios.get(`https://api.quran.com/api/v4/recitations/${reciter.id}/by_page/${page}`);

            // Map the audio URLs for the current reciter and append to the array
            const audioFiles = audioResponse.data.audio_files.map(audio => ({
                verse_key: audio.verse_key,
                reciter: reciter.name,
                url: `${AUDIO_BASE_URL}${audio.url}`  // Complete the URL
            }));

            allAudioFiles.push(...audioFiles); // Add reciter's audio to the full list
        }

        res.json({
            page: page,
            verses: textResponse.data.verses,
            audio: allAudioFiles  // Return combined audio for all reciters
        });

    } catch (error) {
        console.error("Error fetching data:", error);
        res.status(500).json({ error: "Error fetching data" });
    }
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

*/


/*
const express = require("express");
const axios = require("axios");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
const PORT = process.env.PORT || 5000;

// ✅ Get All Juz' (Ajzaa) Information
app.get("/juz/:juzNumber", async (req, res) => {
    const { juzNumber } = req.params;

    try {
        const response = await axios.get(`https://api.alquran.cloud/v1/juz/${juzNumber}`);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch Juz data" });
    }
});

// ✅ Get Ahzab Quarter (Hizb) Information
app.get("/hizb/:hizbNumber", async (req, res) => {
    const { hizbNumber } = req.params;

    try {
        const response = await axios.get("https://api.alquran.cloud/v1/quran/quran-uthmani");
        const allAyahs = response.data.data.surahs.flatMap(surah => surah.ayahs);

        const hizbAyahs = allAyahs.filter(ayah => ayah.hizbQuarter === parseInt(hizbNumber));
        if (hizbAyahs.length === 0) return res.status(404).json({ error: "Hizb not found" });

        res.json({ hizbQuarter: hizbNumber, ayahs: hizbAyahs });
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch Hizb data" });
    }
});

// ✅ Get Ayah Details (By Ayah Number)
app.get("/ayah/:ayahNumber", async (req, res) => {
    const { ayahNumber } = req.params;

    try {
        const response = await axios.get(`https://api.alquran.cloud/v1/ayah/${ayahNumber}`);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch Ayah details" });
    }
});

// ✅ Start Server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});


*/


/*
const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();
app.use(cors());
const PORT = 5000;

// Proxy Quran API to fetch Surah info
app.get("/quran/surah/:surahNumber", async (req, res) => {
    const { surahNumber } = req.params;
    try {
        const response = await axios.get(`https://api.quran.com/api/v4/chapters/${surahNumber}`);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch Surah data" });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});


*/


/*

ظظSearch Ayahs by Keyword
app.get("/quran/search", async (req, res) => {
    const { keyword } = req.query;
    try {
        const response = await axios.get(`https://api.quran.com/api/v4/verses/search?q=${keyword}&language=en`);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: "Search failed" });
    }
});

const express = require("express");
const axios = require("axios");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
const PORT = process.env.PORT || 5000;

// Get prayer times by city (Saudi Arabia)
app.get("/prayer-times/:city", async (req, res) => {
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
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

*/


/*
app.get("/prayer-times/location", async (req, res) => {
    const { latitude, longitude } = req.query;

    if (!latitude || !longitude) {
        return res.status(400).json({ error: "Latitude and longitude required" });
    }

    try {
        const response = await axios.get(`https://api.aladhan.com/v1/timings`, {
            params: { latitude, longitude, method: 4 },
        });

        res.json(response.data.data.timings);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch prayer times" });
    }
});



*/

// Proxy Quran API to fetch Surah info
/* app.get("/quran/surah/:surahNumber", async (req, res) => {
    const { surahNumber } = req.params;
    try {
        const response = await axios.get(`https://api.quran.com/api/v4/chapters/${surahNumber}`);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch Surah data" });
    }
}); */


/*
        https://ia600803.us.archive.org/25/items/ALQURANPERPAGEFORMATPNG/page010.png
         */
// Hazab --- Juz' --- Ayah

// Get Quran page with text & audio
/* app.get("/quran/page/:pageNumber", async (req, res) => {
    const page = req.params.pageNumber;

    try {
        const textResponse = await axios.get(`https://api.quran.com/api/v4/verses/by_page/${page}?language=en`);
        const audioResponse = await axios.get(`https://api.quran.com/api/v4/recitations/1/by_page/${page}`);


        res.json({
            page: page,
            verses: textResponse.data.verses,
            audio: audioResponse.data.audio_files,

        });

    } catch (error) {
        res.status(500).json({ error: "Error fetching data" });
    }
});
 */




/* 
// how to get random ayah to be sent to fontend this ayah will be saved 24 hours to be refresh to get another ayah,

const express = require("express");
const axios = require("axios");

const app = express();
const PORT = process.env.PORT || 5000;

// In-memory storage for the random Ayah and its timestamp
let randomAyahData = {
    ayah: null,
    timestamp: null
};

// Helper function to get a random Ayah from the Quran API
async function getRandomAyah() {
    const randomPage = Math.floor(Math.random() * 604) + 1; // 604 is the number of pages in the Quran
    const randomVerse = Math.floor(Math.random() * 20) + 1; // Verses range from 1 to 20 per page (on average)

    try {
        // Fetch the random Ayah (Verse) from the Quran API
        const response = await axios.get(`https://api.quran.com/api/v4/verses/by_page/${randomPage}?language=en`);
        const verse = response.data.verses[randomVerse - 1]; // Adjust for 0-based index
        return verse;
    } catch (error) {
        console.error("Error fetching random Ayah:", error);
        return null;
    }
}

// Helper function to check if 24 hours have passed
function has24HoursPassed() {
    if (!randomAyahData.timestamp) return true; // If no timestamp is stored, refresh it

    const now = Date.now();
    const timeDifference = now - randomAyahData.timestamp;
    const hoursPassed = timeDifference / (1000 * 60 * 60); // Convert to hours
    return hoursPassed >= 24;
}

// Route to get the random Ayah
app.get("/random-ayah", async (req, res) => {
    try {
        // Check if the Ayah needs to be refreshed (24 hours have passed)
        if (has24HoursPassed()) {
            const newAyah = await getRandomAyah();
            if (newAyah) {
                // Update the random Ayah and timestamp
                randomAyahData.ayah = newAyah;
                randomAyahData.timestamp = Date.now();
            }
        }

        // Send the random Ayah to the frontend
        res.json({
            ayah: randomAyahData.ayah,
            timestamp: randomAyahData.timestamp
        });
    } catch (error) {
        res.status(500).json({ error: "Error fetching random Ayah" });
    }
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});



*/


/* 

const express = require("express");
const axios = require("axios");

const app = express();
const PORT = process.env.PORT || 5000;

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
app.get("/prayer-times/location", async (req, res) => {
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
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});


*/



/* 

const express = require("express");
const cron = require("node-cron");
const axios = require("axios");
const admin = require("firebase-admin");

const app = express();
const PORT = 3000;

// Firebase Admin SDK setup for sending notifications (Replace with your service account key)
const serviceAccount = require("./firebase-service-account.json"); // Download from Firebase Console
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

// Mock user tokens (You should store these in the database)
const userTokens = ["your_fcm_token_here"];

// Function to fetch prayer times
async function getPrayerTimes(latitude, longitude) {
  try {
    const response = await axios.get("https://api.aladhan.com/v1/timings", {
      params: { latitude, longitude, method: 4 },
    });
    return response.data.data.timings;
  } catch (error) {
    console.error("Error fetching prayer times:", error);
    return null;
  }
}

// Function to send push notifications
async function sendNotification(title, body) {
  if (!userTokens.length) return;
  
  const message = {
    notification: { title, body },
    tokens: userTokens,
  };

  try {
    await admin.messaging().sendMulticast(message);
    console.log("Notification sent successfully");
  } catch (error) {
    console.error("Error sending notification:", error);
  }
}

// Schedule a cron job to check prayer times every minute
cron.schedule("* * * * *", async () => {
  console.log("Checking prayer times...");

  const latitude = "24.7136";  // Example: Riyadh, Saudi Arabia
  const longitude = "46.6753";

  const prayerTimes = await getPrayerTimes(latitude, longitude);
  if (!prayerTimes) return;

  const now = new Date();
  const currentTime = now.toTimeString().slice(0, 5); // Get HH:MM format

  for (const [prayer, time] of Object.entries(prayerTimes)) {
    if (time === currentTime) {
      console.log(`Time for ${prayer}! Sending notification...`);
      await sendNotification(`Time for ${prayer}`, `It's now time for ${prayer}. Please pray.`);
    }
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});


*/



/* 
const express = require("express");
const axios = require("axios");
const moment = require("moment"); // For handling dates

const app = express();
const PORT = 3000;

app.get("/prayer-times/next-14-days", async (req, res) => {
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
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});


*/