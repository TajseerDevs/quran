// /services/fcmTokenService.js

const UserPreferences = require('../Models/UserPreferences');

/**
 * Save or update the FCM token for a user.
 * @param {number} userId - The user ID
 * @param {string} fcmToken - The FCM token
 */
async function saveFCMToken(userId, fcmToken) {
  try {
    // Upsert: Insert new or update existing FCM token for user
    await UserPreferences.upsert({
      userId: userId,
      fcmToken: fcmToken,
      notificationsEnabled: true, // Assuming user wants notifications enabled by default
    });
  } catch (error) {
    console.error('Error saving/updating FCM token:', error);
  }
}

module.exports = {
  saveFCMToken,
};
