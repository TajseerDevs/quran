// utils/notificationUtils.js
const admin = require('firebase-admin');
const serviceAccount = require('../certs/quran-25a26-firebase-adminsdk-fbsvc-76bbcdd5cc.json'); // Path to the Firebase service account key

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

module.exports = admin;
/* 
// /utils/notificationUtils.js

const admin = require('../config/firebaseConfig'); // Import Firebase Admin SDK

module.exports = admin;

*/