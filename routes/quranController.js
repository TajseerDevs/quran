const express = require('express');
const { QuranPageDetails, QuranAudio, QuranAjzaa, getSurahAudioFull, QuranAhzab, QuranAyahDetails, QuranSurah, getAudioSurah, getRangeAudioFull } = require('../controllers/quranController');
const { tafasir } = require('../controllers/favorite');

const quranRouter = express.Router();

// was added on postman
quranRouter.get("/page/:pageNumber", QuranPageDetails);

// Get Quran page with text & audio for multiple reciters 
// was added on postman
quranRouter.get("/page-new/:pageNumber/:reciter", QuranAudio)

// was added on postman
quranRouter.get("/juz/:juzNumber", QuranAjzaa);

// was added on postman
quranRouter.get("/hizb/:hizbNumber", QuranAhzab);

// was added on postman
quranRouter.get("/ayah/:ayahNumber", QuranAyahDetails);

// was added on postman
quranRouter.get('/getSurahAudio/:recitationId/:surahId', getSurahAudioFull)

// was added on postman
quranRouter.get('/getSurah/:surahNumber', QuranSurah)

quranRouter.get("/surah/:reciter/:surahNumber", getAudioSurah)

quranRouter.get("/rangeAudio/:fromSurah/:toSurah/:fromAyah/:toAyah/:recitationId", getRangeAudioFull)

quranRouter.get("/tafsir", tafasir)

module.exports = quranRouter;