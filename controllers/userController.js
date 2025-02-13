// /controllers/userController.js

const { saveFCMToken } = require('../services/fcmTokenService');
const UserPreferences = require('../Models/UserPreferences');


async function registerUser(req, res) {
  const { userId, fcmToken, notificationsEnabled } = req.body;

  if (!userId || !fcmToken) {
    return res.status(400).json({ message: 'User ID and FCM token are required.' });
  }

  try {
    // Save or update the FCM token for the user
    await saveFCMToken(userId, fcmToken);

    // Update notification preference if provided
    if (notificationsEnabled !== undefined) {
      await UserPreferences.update({ notificationsEnabled }, { where: { userId } });
    }

    return res.status(200).json({ message: 'User registered successfully' });
  } catch (error) {
    console.error('Error registering user:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
}


async function getUserPreferences(req, res) {
  const { userId } = req.params;

  try {
    const userPreferences = await UserPreferences.findOne({ where: { userId } });

    if (!userPreferences) {
      return res.status(404).json({ message: 'User not found.' });
    }

    return res.status(200).json(userPreferences);
  } catch (error) {
    console.error('Error fetching user preferences:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
}

module.exports = {
  registerUser,
  getUserPreferences,
};
