const axios = require("axios");
const AyahCache = require('../Models/AyahCache')

// Helper function to get a random Ayah from the Quran API
async function getRandomAyah() {
    const randomPage = Math.floor(Math.random() * 604) + 1;
    try {
        const response = await axios.get(`https://api.quran.com/api/v4/verses/by_page/${randomPage}?language=en`);
        const verses = response.data.verses;
        if (!verses || verses.length === 0) throw new Error("No verses found");

        const randomVerse = Math.floor(Math.random() * verses.length);
        return verses[randomVerse];
    } catch (error) {
        console.error("Error fetching random Ayah:", error);
        return null;
    }
}

// Function to check if 24 hours have passed
async function has24HoursPassed(lastTimestamp) {
    if (!lastTimestamp) return true;
    return (Date.now() - new Date(lastTimestamp).getTime()) >= 24 * 60 * 60 * 1000;
}

// Function to get or refresh the cached Ayah
async function getOrRefreshAyah() {
    let lastAyah = await AyahCache.findOne({ order: [["timestamp", "DESC"]] });

    if (!lastAyah || await has24HoursPassed(lastAyah.timestamp)) {
        const newAyah = await getRandomAyah();
        if (newAyah) {
            await AyahCache.destroy({ where: {} });
            lastAyah = await AyahCache.create({
                ayah_id: newAyah.id,
                verse_number: newAyah.verse_number,
                verse_key: newAyah.verse_key,
                hizb_number: newAyah.hizb_number,
                rub_el_hizb_number: newAyah.rub_el_hizb_number,
                ruku_number: newAyah.ruku_number,
                manzil_number: newAyah.manzil_number,
                sajdah_number: newAyah.sajdah_number,
                page_number: newAyah.page_number,
                juz_number: newAyah.juz_number,
                timestamp: new Date()
            });
        }
    }
    return lastAyah;
}

async function getAyahText(ayahId) {
    try {
        // Fetch Arabic text
        const arabicResponse = await axios.get(`https://api.alquran.cloud/v1/ayah/${ayahId}`);
        const arabicText = arabicResponse.data?.data?.text || null;

        // Fetch English translation (Sahih International)
        const englishResponse = await axios.get(`https://api.alquran.cloud/v1/ayah/${ayahId}/en.sahih`);
        const englishText = englishResponse.data?.data?.text || null;

        return {
            arabic: arabicText,
            english: englishText
        };
    } catch (error) {
        console.error("Error fetching Ayah:", error);
        return null;
    }
}


// Route to get the cached Ayah
const AyahRandom = async (req, res) => {

    try {
        const ayahData = await getOrRefreshAyah();
        const ayahText = await getAyahText(ayahData.ayah_id);
        
        console.log(ayahData);
        
        if (!ayahData) {
            res.status(500).json({ error: "No Ayah found and unable to fetch new one." });
        } else {

            res.json({
                ayah: {
                    id: ayahData.ayah_id,
                    verse_number: ayahData.verse_number,
                    verse_key: ayahData.verse_key,
                    hizb_number: ayahData.hizb_number,
                    rub_el_hizb_number: ayahData.rub_el_hizb_number,
                    ruku_number: ayahData.ruku_number,
                    manzil_number: ayahData.manzil_number,
                    sajdah_number: ayahData.sajdah_number,
                    page_number: ayahData.page_number,
                    juz_number: ayahData.juz_number,
                    ayahDetails: ayahText
                },
                timestamp: ayahData.timestamp.getTime()
            });
        }
    } catch (error) {
        res.status(500).json({ error: "Error fetching Ayah" });
    }
};

/* 
if we need database for last opened page ayah and sourah quran 
to be this saved and once opened application will show the last reading as hestory,
so should we create table postghres for this and api.
*/

/* 
// tafseerId === >
  "tafseer_name": "التفسير الميسر", 1
  "tafseer_name": "تفسير الجلالين", 2
  "tafseer_name": "تفسير السعدي", 3
  "tafseer_name": "تفسير ابن كثير", 4
  "tafseer_name": "تفسير الوسيط لطنطاوي", 5
  "tafseer_name": "تفسير البغوي", 6
  "tafseer_name": "تفسير القرطبي", 7
  "tafseer_name": "تفسير الطبري", 8
  "tafseer_name": "Arberry", 9
  "tafseer_name": "Yusuf Ali", 10
  "tafseer_name": "Keyzer", 11
 "tafseer_name": "Leemhuis", 12
*/

const tafasir = async (req, res) => {
    const { tafseerId, surah, ayah } = req.query;

    if (!tafseerId || !surah || !ayah) {
        return res.status(400).json({ error: "tafseerId, surah, and ayah are required" });
    }

    try {
        const url = `http://api.quran-tafseer.com/tafseer/${tafseerId}/${surah}/${ayah}`;
        const response = await axios.get(url);

        if (response.data && response.data.text) {
            res.json({
                tafseerId,
                surah,
                ayah,
                tafsir: response.data.text,
            });
        } else {
            res.status(404).json({ error: "Tafsir not found." });
        }
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch Tafsir", details: error.message });
    }
};


module.exports = {
    AyahRandom,
    tafasir
};