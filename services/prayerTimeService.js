// services/prayerTimeService.js
const axios = require('axios');
const moment = require('moment-timezone');

// Function to fetch prayer times
async function getPrayerTimes(latitude, longitude, timezone) {
  const url = `https://api.aladhan.com/v1/timings?latitude=${latitude}&longitude=${longitude}&method=4`;

  try {
    const response = await axios.get(url);
    if (response.data.code === 200) {
      //console.log(response.data.data.timings);
      
      return response.data.data.timings; 
    } else {
      console.error('Failed to fetch prayer times:', response.data);
      return null;
    }
  } catch (error) {
    console.error('Error fetching prayer times:', error.message || error);
    return null;
  }
}

module.exports = {
  getPrayerTimes,
};