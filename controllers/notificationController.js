// /controllers/notificationController.js

const admin = require('../utils/notificationUtils');  // Firebase Admin SDK
const UserPreferences = require('../Models/UserPreferences');  // User model

/**
 * Sends a push notification to users based on prayer time.
 * @param {string} prayer - The prayer name (e.g., "Fajr", "Dhuhr")
 * @param {string} message - The message to send to users
 */
async function sendNotificationToUsers(prayer, message) {
  try {
    // Fetch users with notifications enabled
    const users = await UserPreferences.findAll({ where: { notificationsEnabled: true } });
    const userTokens = users.map(user => user.fcmToken).filter(Boolean);  // Collect valid tokens

    if (!userTokens.length) return;  // No tokens to send notifications to

    const payload = {
      notification: {
        title: `Time for ${prayer}`,
        body: message,
      },
      tokens: userTokens,  // Send to all valid tokens (devices)
    };

    // Send the notification via FCM
    await admin.messaging().sendMulticast(payload);
    console.log(`Notification sent for ${prayer}`);
  } catch (error) {
    console.error(`Error sending notification for ${prayer}:`, error);
  }
}

module.exports = {
  sendNotificationToUsers,
};
