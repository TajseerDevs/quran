const { calculatePrayerTimes } = require('../utils/prayerTimes'); // Calculate prayer times based on latitude and longitude
const { sendNotification } = require('../utils/notificationUtils'); // Function to send FCM notification
const UserPreferences = require('../Models/UserPreferences'); // Import the model

// Function to send prayer notifications
const sendPrayerNotifications = async () => {
  const today = new Date();

  // Get all user preferences
  const users = await UserPreferences.findAll();

  users.forEach((user) => {
    const prayerTimes = calculatePrayerTimes(user.latitude, user.longitude, today);

    for (const [prayer, time] of Object.entries(prayerTimes)) {
      const notificationTime = user.notificationTime[prayer];

      if (notificationTime) {
        const fcmToken = user.fcmToken;
        const title = `${prayer} Prayer Time`;
        const message = `It's time for ${prayer} prayer.`;

        if (notificationTime === 'at') {
          sendNotification(fcmToken, title, message);
        } else if (notificationTime === 'before') {
          // Send notification before prayer time
        } else if (notificationTime === 'after') {
          // Send notification after prayer time
        }
      }
    }
  });
};

// Schedule this function as needed (every minute/hour, etc.)
