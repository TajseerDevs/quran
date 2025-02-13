const cron = require('cron');
const moment = require('moment-timezone');
const { getPrayerTimes } = require('../services/prayerTimeService');
const { sendNotificationToUsers } = require('../controllers/notificationController');

// Cron job to check prayer times every minute
const prayerTimeCronJob = new cron.CronJob('* * * * *', async () => {
    console.log('Checking prayer times...');
    const latitude = '24.7136';  // Riyadh, Saudi Arabia
    const longitude = '46.6753';
    const timezone = 'Asia/Riyadh';  // Set to user timezone

    const prayerTimes = await getPrayerTimes(latitude, longitude, timezone);
    if (!prayerTimes) return;

    const now = moment().tz(timezone).format('HH:mm');

    // Compare each prayer time to the current time and send notification
    for (const [prayer, time] of Object.entries(prayerTimes)) {
        const prayerTimeFormatted = moment(time, 'HH:mm').format('HH:mm'); // Ensure consistent format
        if (prayerTimeFormatted === now) {
            console.log(`Time for ${prayer}! Sending notification...`);
            await sendNotificationToUsers(prayer, `It's time for ${prayer}. Please pray.`);
        }
    }
});

prayerTimeCronJob.start();
