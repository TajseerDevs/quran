const admin = require('firebase-admin');
const serviceAccount = require('../certs/quran-25a26-firebase-adminsdk-fbsvc-76bbcdd5cc.json'); // Path to Firebase Service Account JSON

// Initialize Firebase Admin SDK with service account credentials
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

module.exports = admin;
