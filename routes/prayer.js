const express = require('express');
const { prayerTimeLocation, paryerTimeCity, prayerTimeForTwoNextWeek } = require('../controllers/prayer');

const prayerRouter = express.Router();

// was added on postman
prayerRouter.get("/next-14-days",prayerTimeLocation);

// was added on postman
prayerRouter.get("/:city", paryerTimeCity);

// was added on postman
prayerRouter.get("/location", prayerTimeForTwoNextWeek);

module.exports = prayerRouter;