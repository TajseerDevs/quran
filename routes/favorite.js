const express = require('express');
const { AyahRandom, tafasir } = require('../controllers/favorite');

const specialRouter = express.Router();

// was added on postman
specialRouter.get("/random-ayah",AyahRandom );

specialRouter.get('/tafsir',tafasir);

module.exports = specialRouter;