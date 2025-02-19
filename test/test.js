const axios = require('axios');
const AUDIO_BASE_URL = "https://download.quranicaudio.com/qdc/"; // Ensure this is correct

// Function to fetch audio for a range of verses between fromSurah, toSurah, fromAyah, toAyah
const getAudioForRange = async (recitationId, fromSurah, toSurah, fromAyah, toAyah) => {
    const audioUrls = [];

    try {
        // Loop over Surahs and Ayahs within the provided range
        for (let surah = fromSurah; surah <= toSurah; surah++) {
            const totalVerses = await getTotalVerses(surah); // Get total verses for each Surah

            // Loop over verses for the current Surah
            const startVerse = (surah === fromSurah) ? fromAyah : 1;
            const endVerse = (surah === toSurah) ? toAyah : totalVerses;

            // Create an array of promises for the Ayah audio URLs
            const requests = [];
            for (let verse = startVerse; verse <= endVerse; verse++) {
                const ayahId = `${surah}:${verse}`;
                const apiUrl = `https://api.quran.com/api/v4/recitations/${recitationId}/by_ayah/${ayahId}`;
                
                // Push each API call to the requests array
                requests.push(
                    axios.get(apiUrl)
                        .then(response => {
                            if (response.data.audio_files && response.data.audio_files.length > 0) {
                                audioUrls.push(AUDIO_BASE_URL + response.data.audio_files[0].url);
                            }
                        })
                        .catch(() => null) // Skip if any error occurs
                );
            } 

            // Wait for all the requests to finish for the current Surah
            await Promise.all(requests);
        }

        return audioUrls; // Return all audio URLs
    } catch (error) {
        console.error("Error fetching audio for range:", error.message);
        return [];
    }
};

// API Endpoint to fetch audio for the range
const getRangeAudioFull = async (req, res) => {
    const { fromSurah, toSurah, fromAyah, toAyah, recitationId } = req.params;

    const parsedFromSurah = parseInt(fromSurah);
    const parsedToSurah = parseInt(toSurah);
    const parsedFromAyah = parseInt(fromAyah);
    const parsedToAyah = parseInt(toAyah);
    const parsedRecitationId = parseInt(recitationId) || 1; // Default recitation ID: 1 (Al-Sudais)

    if (isNaN(parsedFromSurah) || isNaN(parsedToSurah) || isNaN(parsedFromAyah) || isNaN(parsedToAyah) || isNaN(parsedRecitationId)) {
        return res.status(400).json({ error: "Invalid parameters" });
    }

    try {
        // Get the audio URLs for the specified range
        const audioUrls = await getAudioForRange(parsedRecitationId, parsedFromSurah, parsedToSurah, parsedFromAyah, parsedToAyah);

        if (audioUrls.length === 0) {
            return res.status(404).json({ message: "No audio found for the specified range" });
        }

        res.json({ audioUrls });
    } catch (error) {
        console.error("Error fetching range audio:", error);
        res.status(500).json({ error: "Failed to fetch audio for the range", details: error.message });
    }
};

// Function to get the total number of verses in a Surah dynamically
const getTotalVerses = async (surahId) => {
    try {
        const response = await axios.get(`https://api.quran.com/api/v4/chapters/${surahId}`);
        return response.data.chapter.verses_count;
    } catch (error) {
        console.error(`Error fetching total verses for Surah ${surahId}:`, error.message);
        return 7; // Default fallback (Al-Fatiha)
    }
};
