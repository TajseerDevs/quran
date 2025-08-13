const express = require("express");
const path = require('path');
const fs = require('fs');
const morgan = require('morgan');
const axios = require("axios");
const cors = require("cors");
const moment = require("moment");
const bodyParser = require('body-parser');

const quranRouter = require("./routes/quranController");
const specialRouter = require("./routes/favorite");

const app = express();

app.use(bodyParser.json());

app.use(cors({
    origin: process.env.ALLOWED_ORIGINS || '*',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    credentials: true,
}));

// Serve static files Audio from the 'data/audio--'
app.use('/data/audio-ayat', express.static(path.join(__dirname, 'data/audio-ayat')));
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
app.use('/api', specialRouter);

// Basic route to test the server
app.get('/', (req, res) => {
    res.send('Prayer Time Notification Service is running!');
});

const PORT = process.env.PORT || 3060;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

// HTTPS will be added soon
