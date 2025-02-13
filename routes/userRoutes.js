// /routes/userRoutes.js

const express = require('express');
const { registerUser, getUserPreferences } = require('../controllers/userController');

const router = express.Router();

// Route for user registration and updating preferences
router.post('/register', registerUser);

// Route for fetching user preferences (FCM token and notification status)
router.get('/:userId/preferences', getUserPreferences);

module.exports = router;
