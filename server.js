const express = require("express");
const path = require('path');
const fs = require('fs');
const morgan = require('morgan');
const axios = require("axios");
const cors = require("cors");
const sequelize = require('./config/database');
const moment = require("moment");
const bodyParser = require('body-parser');

const quranRouter = require("./routes/quranController");
const prayerRouter = require("./routes/prayer");
const specialRouter = require("./routes/favorite");
const notificationRoutes = require('./routes/notificationRoutes');
const UserRouter = require("./routes/userRoutes");

const AyahCache = require("./Models/AyahCache");
const ReadingHistory = require('./Models/ReadingHistory');
const UserPreferences = require('./Models/UserPreferences');
const AyahText = require('./Models/AyahText');

const app = express();

app.use(bodyParser.json());

app.use(cors({
    origin: process.env.ALLOWED_ORIGINS || '*', // Allow all origins if not specified
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    credentials: true,  // Allow credentials (cookies, authorization headers, etc.)
}));

// Sync Database
/*
(async () => {
    try {
        await sequelize.authenticate();
        console.log("Connected to PostgreSQL ✅");
        await AyahCache.sync(); // Creates table if it doesn't exist
        console.log("AyahCache table is ready 🚀");
    } catch (error) {
        console.error("Database connection error ❌:", error);
    }
})();
*/

/* 
sequelize.sync({ force: true }).then(() => {
    console.log("Database & tables created!");
});
*/

// Serve static files Audio from the 'data/audio--'
app.use('/data/audio-ayat', express.static(path.join(__dirname, 'data/audio-ayat')));

// Serve static files Audio from the 'data/audio--'
app.use('/data/audio', express.static(path.join(__dirname, 'data/audio')));

// Serve static files from the 'data/images/madinah' folder
app.use("/data/images/madinah", express.static(path.join(__dirname, "data/images/madinah")));

// Parse incoming JSON and URL-encoded data
app.use(express.json({ limit: process.env.incoming_parses_limit || '10kb' }));
app.use(express.urlencoded({ extended: true }));

// Log HTTP requests to the access.log file
const accessLogStream = fs.createWriteStream(path.join(__dirname, 'access.log'), { flags: 'a' });
app.use(morgan(process.env.Morgan_Application_Performance_Format || 'combined', { stream: accessLogStream }));

// Route List API 
app.use('/quran', quranRouter);
app.use('/prayer-times', prayerRouter);
app.use('/api', specialRouter);
app.use('/user', UserRouter);
app.use('/api/notifications', notificationRoutes);

// running cronjob
require('./services/cron')

// Basic route to test the server
app.get('/', (req, res) => {
    res.send('Prayer Time Notification Service is running!');
});

const PORT = process.env.PORT;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

// HTTPS will be added soooon