// /routes/notificationRoutes.js

const express = require('express');
const { sendNotificationToUsers } = require('../controllers/notificationController');

const router = express.Router();

// Route for manually triggering notifications (this could be for testing purposes)
router.post('/send', async (req, res) => {
  const { prayer, message } = req.body;

  if (!prayer || !message) {
    return res.status(400).json({ message: 'Prayer name and message are required.' });
  }

  try {
    await sendNotificationToUsers(prayer, message);
    return res.status(200).json({ message: 'Notification sent successfully.' });
  } catch (error) {
    return res.status(500).json({ message: 'Error sending notification.' });
  }
});

module.exports = router;
