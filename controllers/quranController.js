const axios = require("axios");

// Quran.com Base URL for Audio Files
const AUDIO_BASE_URL = "https://verses.quran.com/";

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

/* const QuranPageDetails = async (req, res) => {

    const page = req.params.pageNumber;

    try {
        // Get Quran text
        const textResponse = await axios.get(`https://api.quran.com/api/v4/verses/by_page/${page}?language=en`);

        // Get images 
        const imageResponse = `https://ia600803.us.archive.org/25/items/ALQURANPERPAGEFORMATPNG/page${page}.png`;

        res.json({
            page: page,
            verses: textResponse.data.verses,
            image: imageResponse
        });

    } catch (error) {
        console.error("Error fetching data:", error);
        res.status(500).json({ error: "Error fetching data" });
    }
};
 */
const QuranPageDetails = async (req, res) => {
    const page = req.params.pageNumber;

    try {
        // Get Quran verses for the specific page
        const textResponse = await axios.get(`https://api.quran.com/api/v4/verses/by_page/${page}?language=en`);

        // Get images for the page
        const imageResponse = `https://ia600803.us.archive.org/25/items/ALQURANPERPAGEFORMATPNG/page${page}.png`;

        // Enhance each verse with Arabic and English text
        const versesWithText = await Promise.all(
            textResponse.data.verses.map(async (verse) => {
                const ayahId = verse.verse_number;
                const ayahText = await getAyahText(ayahId);
                return {
                    ...verse,
                    arabicText: ayahText.arabic,
                    englishText: ayahText.english,
                };
            })
        );

        res.json({
            page: page,
            verses: versesWithText,
            image: imageResponse
        });

    } catch (error) {
        console.error("Error fetching data:", error);
        res.status(500).json({ error: "Error fetching data" });
    }
};



/* 
https://api.quran.com/api/v4/recitations/1/by_page/001

AbdulBaset/Mujawwad/ 1 
AbdulBaset/Murattal/mp 2
Sudais 3 
Shatri 4 
Rifai 5 
Husary_64kbps 6 
Alafasy 7 
Minshawi/Mujawwad 8 
Minshawi/Murattal/ 9
Shuraym/mp3 10
Mohammad_al_Tablaway_ 11 
Husary_Muallim_ 12

*/

const reciters = [
    { id: 1, name: "AbdulBaset-Mujawwad" },
    { id: 2, name: "AbdulBaset-Murattal" },
    { id: 3, name: "Al-Sudais" },
    { id: 4, name: "Shatri" },
    { id: 5, name: "Rifai" },
    { id: 6, name: "Husary" },
    { id: 7, name: "Al-Afasy" },
    { id: 8, name: "Al-Minshawi-Mujawwad" },
    { id: 9, name: "Al-Minshawi-Murattal" },
    { id: 10, name: "Shuraym" },
    { id: 11, name: "Mohammad_al_Tablaway" },
    { id: 12, name: "Husary_Muallim" }
];

const QuranAudio = async (req, res) => {
    const page = req.params.pageNumber;
    const reciter = req.params.reciter;

    try {
        // Fetch the verses text data
        const textResponse = await axios.get(`https://api.quran.com/api/v4/verses/by_page/${page}?language=en`);

        // Fetch the audio data for the reciter
        const audioResponse = await axios.get(`https://api.quran.com/api/v4/recitations/${reciter}/by_page/${page}`);

        // Ensure that both responses contain the expected data
        if (!textResponse.data || !audioResponse.data) {
            return res.status(500).json({ error: "Invalid response from API" });
        }

        // Send back the combined data
        res.json({
            page: page,
            verses: textResponse.data.verses,
            audio: audioResponse.data  // Return the actual audio data from the response
        });

    } catch (error) {
        console.error("Error fetching data:", error);

        // Provide more details about the error in the response
        res.status(500).json({
            error: "Error fetching data",
            details: error.message || "Unknown error"
        });
    }
};


// Function to fetch audio for each verse (using MP3 format)
const getAudioForVerse = (surahId, verseId) => {
    try {
        // Format the audio URL for Sudais recitation
        const audioUrl = `https://verses.quran.com/Sudais/mp3/${String(surahId).padStart(3, '0')}${String(verseId).padStart(3, '0')}.mp3`;

        return audioUrl;  // Return the formatted MP3 URL
    } catch (error) {
        console.error(`Error generating audio URL for Surah ${surahId}, Verse ${verseId}:`, error.message);
        return null;  // Return null in case of an error
    }
};

// Function to get audio for the entire surah (using Promise.all)
const getSurahAudio = async (surahId) => {
    const totalVerses = surahId === 2 ? 286 : 7;  // Handle for Surah Al-Baqarah (286 verses) and Al-Fatiha (7 verses)
    const audioUrls = [];

    for (let verse = 1; verse <= totalVerses; verse++) {
        const audioUrl = getAudioForVerse(surahId, verse);  // Get the audio URL for the verse
        if (audioUrl) {
            audioUrls.push(audioUrl);  // Add valid audio URLs to the list
        }
    }

    return audioUrls;
};

// API Endpoint to get audio for a surah
const getSurahAudioFull = async (req, res) => {
    const surahId = parseInt(req.params.surahId);  // Get surahId from request parameter

    if (isNaN(surahId)) {
        return res.status(400).json({ error: "Invalid Surah ID" });
    }

    try {
        const audioUrls = await getSurahAudio(surahId);  // Get audio for the surah

        if (audioUrls.length === 0) {
            return res.status(404).json({ message: "Audio not found for this surah" });
        }

        res.json({ surahId, audioUrls });  // Send the audio URLs in the response
    } catch (error) {
        console.error("Error fetching surah audio:", error);
        res.status(500).json({ error: "Failed to fetch surah audio", details: error.message });
    }
};

// ✅ Get Ayah Details (By Ayah Number)
const QuranAyahDetails = async (req, res) => {
    const { ayahNumber } = req.params;

    try {
        const response = await axios.get(`https://api.alquran.cloud/v1/ayah/${ayahNumber}`);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch Ayah details" });
    }
};


// ✅ Get All Juz' (Ajzaa) Information
const QuranAjzaa = async (req, res) => {
    const { juzNumber } = req.params;

    try {
        const response = await axios.get(`https://api.alquran.cloud/v1/juz/${juzNumber}`);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch Juz data" });
    }
};

// ✅ Get Ahzab Quarter (Hizb) Information
const QuranAhzab = async (req, res) => {
    const { hizbNumber } = req.params;

    try {
        const response = await axios.get("https://api.alquran.cloud/v1/quran/quran-uthmani");
        const allAyahs = response.data.data.surahs.flatMap(surah => surah.ayahs);

        const hizbAyahs = allAyahs.filter(ayah => ayah.hizbQuarter === parseInt(hizbNumber));
        if (hizbAyahs.length === 0) return res.status(404).json({ error: "Hizb not found" });

        res.json({ hizbQuarter: hizbNumber, ayahs: hizbAyahs });
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch Hizb data" });
    }
};

// ✅ Get Surah Information
const QuranSurah = async (req, res) => {
    const { surahNumber } = req.params;

    try {
        const response = await axios.get(`https://api.alquran.cloud/v1/surah/${surahNumber}`);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch Surah data" });
    }
};

const getAudioSurah = async (req, res) => {
    const { reciter, surahNumber } = req.params;

    try {
        // Fetch the audio data for the specified reciter and Surah
        const audioResponse = await axios.get(`https://api.quran.com/api/v4/chapter_recitations/${reciter}/${surahNumber}`);

        // Check if the response contains the audio file data
        if (!audioResponse.data || !audioResponse.data.audio_file) {
            return res.status(404).json({ error: "Audio file not found" });
        }

        // Extract the audio file information
        const audioFile = audioResponse.data.audio_file;

        // Respond with the audio file details
        res.json({
            surahNumber,
            reciter,
            audioFile
        });

    } catch (error) {
        console.error("Error fetching Surah audio:", error);
        res.status(500).json({
            error: "Failed to fetch Surah audio",
            details: error.message || "Unknown error"
        });
    }
};

module.exports = {
    QuranPageDetails,
    QuranAudio,
    QuranAjzaa,
    QuranAhzab,
    QuranAyahDetails,
    getSurahAudioFull,
    QuranSurah,
    getAudioSurah
}