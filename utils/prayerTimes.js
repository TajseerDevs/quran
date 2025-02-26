const PrayTimes = require('praytimes');

// Function to calculate prayer times for a specific date and location
const calculatePrayerTimes = (latitude, longitude, date) => {
  const prayTimes = new PrayTimes();
  // Calculate prayer times for the given date and location
  const times = prayTimes.getTimes(date, [latitude, longitude]);
  return times;
};

module.exports = { calculatePrayerTimes };

// not working from here to be notified looooool:!