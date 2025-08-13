const axios = require("axios");
const Limiter = require('async-limiter');
const limit = new Limiter({ concurrency: 10 });
const fs = require("fs");
const path = require("path");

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

/* const QuranPageDetails = async (req, res) => {
    const page = req.params.pageNumber;
    const imagePath = path.resolve(process.cwd(), "data/images/madinah", `${page}.png`);

    console.log("Looking for image at:", imagePath);

    try {
        // Get Quran verses for the specific page
        const textResponse = await axios.get(`https://api.quran.com/api/v4/verses/by_page/${page}?language=en`);

        // there are new tables was created called "quran_text" need to get the aya text from it based on index that will be get from this "verses": {
        // "verses": [
        //    {
        //      "id": 6156,
        // Enhance each verse with Arabic and English text 
        const versesWithText = await Promise.all(
            textResponse.data.verses.map(async (verse) => {
                const ayahId = verse.id;
                const ayahText = await AyahText.findOne({ where: { index: ayahId } })
                //const userPreferences = await UserPreferences.findOne({ where: { userId } });
                return {
                    ...verse,
                    arabicText: ayahText.text,
                };
            })
        );

        // Check if the image file exists using fs.stat for better error handling
        fs.stat(imagePath, (err, stats) => {
            if (err || !stats.isFile()) {
                console.error("Image not found or inaccessible:", err);
                return res.status(404).json({ error: "Image not found" });
            }

            res.json({
                page: page,
                verses: versesWithText,
                image: `/data/images/madinah/${page}.png`
            });
        });
    } catch (error) {
        console.error("Error fetching data:", error);
        res.status(500).json({ error: "Error fetching data" });
    }
}; */

/* 


const axios = require("axios");

const QuranPageDetails = async (req, res) => {
    const page = req.params.pageNumber;
    const imagePath = path.join(__dirname, "data", "images", "madinah", `${page}.png`);

    try {
        // Get Quran verses for the specific page
        const textResponse = await axios.get(`https://api.quran.com/api/v4/verses/by_page/${page}?language=en`);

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

        // Check if the image file exists
        if (!fs.existsSync(imagePath)) {
            return res.status(404).json({ error: "Image not found" });
        }

        res.json({
            page: page,
            verses: versesWithText,
            image: `/data/images/madinah/${page}.png`
        });
    } catch (error) {
        console.error("Error fetching data:", error);
        res.status(500).json({ error: "Error fetching data" });
    }
};

module.exports = QuranPageDetails;



*/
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
    // Holed here for real data fetching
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
/* 
const baseAudioPath = path.join(__dirname, "../data/audio-ayat"); // Go up level

const QuranAudio = async (req, res) => {
    const page = req.params.pageNumber;
    const reciter = req.params.reciter;

    try {
        // Fetch the verses text data
        const textResponse = await axios.get(`https://api.quran.com/api/v4/verses/by_page/${page}?language=en`);

        if (!textResponse.data || !textResponse.data.verses) {
            return res.status(500).json({ error: "Invalid response from API" });
        }

        // Prepare the audio data response
        const audioFiles = textResponse.data.verses.map(verse => {
            const verseKey = verse.verse_key; // Example: "2:1"
            let [surah, ayah] = verseKey.split(":").map(num => num.padStart(3, "0"));

            // Adjust Ayah number to match filename convention if needed
            const audioFileName = `${surah}${ayah}.mp3`;

            // 🔥 Fix: Correct base path (removes 'controllers')
            let audioFilePath = path.join(baseAudioPath, reciter, audioFileName);
            audioFilePath = audioFilePath.replace(/\\/g, "/"); // Normalize path for Windows

            console.log("Checking file:", audioFilePath);

            // Check if the file exists
            const fileExists = fs.existsSync(audioFilePath);
            console.log("File exists:", fileExists);

            return {
                verse_key: verseKey,
                url: fileExists ? `/data/audio-ayat/${reciter}/${audioFileName}` : null // Return only valid files
            };
        }).filter(file => file.url !== null); // Remove missing files

        // Build the final response
        const response = {
            page: page,
            verses: textResponse.data.verses,
            audio: {
                audio_files: audioFiles,
                pagination: {
                    per_page: 10,
                    current_page: 1,
                    next_page: null,
                    total_pages: 1,
                    total_records: audioFiles.length
                }
            }
        };

        res.json(response);

    } catch (error) {
        console.error("Error fetching data:", error);
        res.status(500).json({
            error: "Error fetching data",
            details: error.message || "Unknown error"
        });
    }
};
 */

/* 
i make the data audio inside folder as this 
data/audio-ayat/numberOfReciter/numberOfAyat

the mp3 extention

textResponse return this
        {
            "id": 8,
            "verse_number": 1,
            "verse_key": "2:1",
            "hizb_number": 1,
            "rub_el_hizb_number": 1,
            "ruku_number": 2,
            "manzil_number": 1,
            "sajdah_number": null,
            "page_number": 2,
            "juz_number": 1
        },

need to use this 2:1 to find the specific audio as the number of audio like this 1001 to return all audios 
*/
/* // Function to fetch audio for each verse (using MP3 format)
const getAudioForVerse = (surahId, verseId) => {
    try {
        // https://api.quran.com/api/v4/recitations/1/by_ayah/001007
        const audioUrl = `https://api.quran.com/api/v4/recitations/1/by_ayah/${String(surahId).padStart(3, '0')}${String(verseId).padStart(3, '0')}`;
        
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
 */

// use promise.all // 

/* // Function to fetch the correct MP3 URL for a given Surah and Ayah
const getAudioForVerse = async (recitationId, surahId, verseId) => {
    try {
        const ayahId = `${surahId}:${verseId}`; // Format as "1:1"
        const apiUrl = `https://api.quran.com/api/v4/recitations/${recitationId}/by_ayah/${ayahId}`;

        // Fetch data from API
        const response = await axios.get(apiUrl);

        // Check if response contains valid data
        if (response.data.audio_files && response.data.audio_files.length > 0) {
            return AUDIO_BASE_URL + response.data.audio_files[0].url; // Return MP3 URL
        }

        return null; // No audio found
    } catch (error) {
        console.error(`Error fetching audio for Surah ${surahId}, Verse ${verseId}:`, error.message);
        return null;
    }
};

// Function to get audio URLs for an entire Surah
const getSurahAudio = async (recitationId, surahId, totalVerses) => {
    const audioUrls = [];

    for (let verse = 1; verse <= totalVerses; verse++) {
        const audioUrl = await getAudioForVerse(recitationId, surahId, verse);
        if (audioUrl) {
            audioUrls.push(audioUrl);
        }
    }

    return audioUrls;
};

// API Endpoint to get full Surah audio
const getSurahAudioFull = async (req, res) => {
    const surahId = parseInt(req.params.surahId);
    const recitationId = parseInt(req.params.recitationId) || 1; // Default to recitation 1 (Al-Sudais)

    if (isNaN(surahId) || isNaN(recitationId)) {
        return res.status(400).json({ error: "Invalid Surah ID or Recitation ID" });
    }

    try {
        const totalVerses = await getTotalVerses(surahId); // Function to get total verses dynamically
        const audioUrls = await getSurahAudio(recitationId, surahId, totalVerses);

        if (audioUrls.length === 0) {
            return res.status(404).json({ message: "Audio not found for this Surah" });
        }

        res.json({ surahId, recitationId, audioUrls });
    } catch (error) {
        console.error("Error fetching Surah audio:", error);
        res.status(500).json({ error: "Failed to fetch Surah audio", details: error.message });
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
}; */

/* 
Old (Sequential)	~28 seconds
New (Parallel)	~2-5 seconds 
*/
/* 
// if i want to use the data files from my data as well for these function instead of api as the response is below 
{
    "surahId": 2,
    "recitationId": 3,
    "audioUrls": [
        "https://verses.quran.com/Sudais/mp3/002001.mp3",
        "https://verses.quran.com/Sudais/mp3/002002.mp3",
        "https://verses.quran.com/Sudais/mp3/002003.mp3",
        "https://verses.quran.com/Sudais/mp3/002004.mp3",
        "https://verses.quran.com/Sudais/mp3/002005.mp3",
        "https://verses.quran.com/Sudais/mp3/002006.mp3",
        "https://verses.quran.com/Sudais/mp3/002007.mp3",
        "https://verses.quran.com/Sudais/mp3/002008.mp3",
        "https://verses.quran.com/Sudais/mp3/002009.mp3",
        .. for all surah 
*/
// Function to fetch the correct MP3 URL for multiple verses in parallel
const getAudioForSurah = async (recitationId, surahId, totalVerses) => {
    try {
        const requests = Array.from({ length: totalVerses }, (_, index) => {
            const ayahId = `${surahId}:${index + 1}`;
            const apiUrl = `https://api.quran.com/api/v4/recitations/${recitationId}/by_ayah/${ayahId}`;
            return axios.get(apiUrl).then(response => {
                if (response.data.audio_files && response.data.audio_files.length > 0) {
                    return AUDIO_BASE_URL + response.data.audio_files[0].url;
                }
                return null;
            }).catch(() => null);
        });

        // Fetch all URLs in parallel
        const audioUrls = await Promise.all(requests);
        return audioUrls.filter(url => url !== null); // Remove null values
    } catch (error) {
        console.error(`Error fetching Surah ${surahId} audio:`, error.message);
        return [];
    }
};

// API Endpoint to get full Surah audio
const getSurahAudioFull = async (req, res) => {
    const surahId = parseInt(req.params.surahId);
    const recitationId = parseInt(req.params.recitationId) || 1; // Default to recitation 1 (Al-Sudais)

    if (isNaN(surahId) || isNaN(recitationId)) {
        return res.status(400).json({ error: "Invalid Surah ID or Recitation ID" });
    }

    try {
        const totalVerses = await getTotalVerses(surahId);
        const audioUrlsRaw = await getAudioForSurah(recitationId, surahId, totalVerses);

        const audioUrls = audioUrlsRaw.map(url => {
            if (/^https?:\/\//i.test(url)) {
                // If the URL already starts with mirrors.quranicaudio.com,
                // don't prepend verses.quran.com
                if (url.includes('mirrors.quranicaudio.com')) {
                    return url.replace(/^https:\/\/verses\.quran\.com\/+/, 'https://');
                }
                return url;
            }
            return `https://verses.quran.com/${url.replace(/^\/+/, '')}`;
        });

        res.json({ surahId, recitationId, audioUrls });


    } catch (error) {
        console.error("Error fetching Surah audio:", error);
        res.status(500).json({ error: "Failed to fetch Surah audio", details: error.message });
    }
};

// Function to get the total number of verses in a Surah dynamically (cached for speed)
const getTotalVerses = async (surahId) => {
    try {
        const response = await axios.get(`https://api.quran.com/api/v4/chapters/${surahId}`);
        return response.data.chapter.verses_count;
    } catch (error) {
        console.error(`Error fetching total verses for Surah ${surahId}:`, error.message);
        return 7; // Default fallback (Al-Fatiha)
    }
};


// Define the base path for local audio storage
const AUDIO_BASE_PATH = path.join(__dirname, "../data/audio-ayat");

/* const getAudioForSurah = async (recitationId, surahId, totalVerses) => {
    try {
        const audioUrls = [];

        for (let index = 1; index <= totalVerses; index++) {
            // Format Surah and Ayah number correctly (e.g., 002001.mp3)
            const surahFormatted = surahId.toString().padStart(3, "0");
            const ayahFormatted = index.toString().padStart(3, "0");
            const audioFileName = `${surahFormatted}${ayahFormatted}.mp3`;

            // Construct local file path
            const audioFilePath = path.join(AUDIO_BASE_PATH, recitationId.toString(), audioFileName);
            const normalizedPath = audioFilePath.replace(/\\/g, "/"); // Normalize for Windows

            console.log("Checking file:", normalizedPath);

            
            //data/audio-ayat/${reciter}/${audioFileName}
            

            // Check if the file exists
            if (fs.existsSync(audioFilePath)) {
                audioUrls.push(`/data/audio-ayat/${recitationId}/${audioFileName}`); // Store only existing files
            }
        }

        return audioUrls;
    } catch (error) {
        console.error(`Error fetching local audio for Surah ${surahId}:`, error.message);
        return [];
    }
}; */

// API Endpoint to get full Surah audio
/* const getSurahAudioFull = async (req, res) => {
    const surahId = parseInt(req.params.surahId);
    const recitationId = parseInt(req.params.recitationId) || 1; // Default to recitation 1

    if (isNaN(surahId) || isNaN(recitationId)) {
        return res.status(400).json({ error: "Invalid Surah ID or Recitation ID" });
    }

    try {
        const totalVerses = await getTotalVerses(surahId); // Get verse count from local file or database
        const audioUrls = await getAudioForSurah(recitationId, surahId, totalVerses);

        if (audioUrls.length === 0) {
            return res.status(404).json({ message: "Audio not found for this Surah" });
        }

        res.json({ surahId, recitationId, audioUrls });
    } catch (error) {
        console.error("Error fetching Surah audio:", error);
        res.status(500).json({ error: "Failed to fetch Surah audio", details: error.message });
    }
}; */

/* const getTotalVerses = async (surahId) => {
    try {
        const response = await axios.get(`https://api.quran.com/api/v4/chapters/${surahId}`);
        return response.data.chapter.verses_count;
    } catch (error) {
        console.error(`Error fetching total verses for Surah ${surahId}:`, error.message);
        return 7; // Default fallback (Al-Fatiha)
    }
};
 */
// if we need to create new function that we get fromsurah, toSurah, fromAyah, toAyah, reciterid and based on these will return all ayah audio between them
// Loop from first surah until the end surah and fetching all eyat for each one

// Function to fetch audio for a range of verses between fromSurah, toSurah, fromAyah, toAyah
/* const getAudioForRange = async (recitationId, fromSurah, toSurah, fromAyah, toAyah) => {
    const audioUrls = [];
    const limiter = new Limiter({ concurrency: 10 }); // Limit concurrent requests to 10

    try {
        // Loop over Surahs and Ayahs within the provided range
        for (let surah = fromSurah; surah <= toSurah; surah++) {
            const totalVerses = await getTotalVerses(surah); // Get total verses for each Surah

            // Loop over verses for the current Surah
            const startVerse = (surah === fromSurah) ? fromAyah : 1;
            const endVerse = (surah === toSurah) ? toAyah : totalVerses;

            const requests = []; // Store promises for batch processing

            for (let verse = startVerse; verse <= endVerse; verse++) {
                const ayahId = `${surah}:${verse}`;
                const apiUrl = `https://api.quran.com/api/v4/recitations/${recitationId}/by_ayah/${ayahId}`;

                // Push each request into the limiter queue
                requests.push(
                    new Promise((resolve) => {
                        limiter.push(async (done) => {
                            try {
                                const response = await axios.get(apiUrl);
                                if (response.data.audio_files && response.data.audio_files.length > 0) {
                                    audioUrls.push(AUDIO_BASE_URL + response.data.audio_files[0].url);
                                }
                            } catch (error) {
                                console.error(`Error fetching audio for ${ayahId}:`, error.message);
                            }
                            done(); // Mark task as done
                            resolve(); // Resolve the promise
                        });
                    })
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
}; */

// Cache to store total verses for each Surah
let totalVersesCache = [];

/**
 * Fetch total verses for all Surahs (once & cache)
 */
const fetchTotalVerses = async () => {
    try {
        const response = await axios.get("https://api.quran.com/api/v4/chapters");
        totalVersesCache = response.data.chapters.map(chapter => chapter.verses_count);
    } catch (error) {
        console.error("Error fetching total verses:", error.message);
        totalVersesCache = new Array(114).fill(7); // Fallback default (7 verses per Surah)
    }
};

/**
 * Fetch audio for a range of Surahs and Ayahs
 */

// need to use here as well the code to fetch the files audio from this path "data/audio-ayat/NumberOfCerties/NumberOfAyat.mp3"
const getAudioForRange = async (recitationId, fromSurah, toSurah, fromAyah, toAyah, AUDIO_BASE_URL) => {
    if (totalVersesCache.length === 0) await fetchTotalVerses(); // Ensure cache is populated

    const audioData = []; // Stores audio with order info
    const requests = [];

    for (let surah = fromSurah; surah <= toSurah; surah++) {
        const totalVerses = totalVersesCache[surah - 1] || 7; // Use cached verse count

        const startVerse = surah === fromSurah ? fromAyah : 1;
        const endVerse = surah === toSurah ? toAyah : totalVerses;

        for (let verse = startVerse; verse <= endVerse; verse++) {
            const ayahId = `${surah}:${verse}`;
            const apiUrl = `https://api.quran.com/api/v4/recitations/${recitationId}/by_ayah/${ayahId}`;

            requests.push(
                axios.get(apiUrl)
                    .then(response => {
                        if (response.data.audio_files?.length > 0) {
                            audioData.push({
                                surah,
                                verse,
                                url: AUDIO_BASE_URL + response.data.audio_files[0].url
                            });
                        }
                    })
                    .catch(() => null) // Ignore errors
            );
        }
    }

    await Promise.allSettled(requests);

    // ✅ **Sort Correctly: First by Surah, then by Ayah**
    audioData.sort((a, b) => {
        if (a.surah === b.surah) {
            return a.verse - b.verse;
        }
        return a.surah - b.surah;
    });

    return audioData.map(item => item.url);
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

/* const getRangeAudioFull = async (req, res) => {
    const { fromSurah, toSurah, fromAyah, toAyah, recitationId } = req.params;

    const parsedFromSurah = parseInt(fromSurah);
    const parsedToSurah = parseInt(toSurah);
    const parsedFromAyah = parseInt(fromAyah);
    const parsedToAyah = parseInt(toAyah);
    const parsedRecitationId = parseInt(recitationId) || 1; // Default recitation ID: 1 (Al-Sudais)

    if (isNaN(parsedFromSurah) || isNaN(parsedToSurah) || isNaN(parsedFromAyah) || isNaN(parsedToAyah) || isNaN(parsedRecitationId)) {
        return res.status(400).json({ error: "Invalid parameters" });
    }

    // Check if recitationId is 6, change base URL accordingly
    const AUDIO_BASE_URL = parsedRecitationId === 6 ? "https:" : "https://verses.quran.com/";

    try {
        // Get the audio URLs for the specified range
        const audioUrls = await getAudioForRange(parsedRecitationId, parsedFromSurah, parsedToSurah, parsedFromAyah, parsedToAyah, AUDIO_BASE_URL);

        if (audioUrls.length === 0) {
            return res.status(404).json({ message: "No audio found for the specified range" });
        }

        res.json({ audioUrls });
    } catch (error) {
        console.error("Error fetching range audio:", error);
        res.status(500).json({ error: "Failed to fetch audio for the range", details: error.message });
    }
}; 


/**
 * API Endpoint to return a range of Ayah audio from local files.
 */
/* const getRangeAudioFull = async (req, res) => {
    const { fromSurah, toSurah, fromAyah, toAyah, recitationId } = req.params;

    const parsedFromSurah = parseInt(fromSurah);
    const parsedToSurah = parseInt(toSurah);
    const parsedFromAyah = parseInt(fromAyah);
    const parsedToAyah = parseInt(toAyah);
    const parsedRecitationId = parseInt(recitationId) || 1; // Default recitation ID: 1

    if (isNaN(parsedFromSurah) || isNaN(parsedToSurah) || isNaN(parsedFromAyah) || isNaN(parsedToAyah) || isNaN(parsedRecitationId)) {
        return res.status(400).json({ error: "Invalid parameters" });
    }

    try {
        // Get the audio URLs for the specified range
        const audioUrls = getAudioForRange(parsedRecitationId, parsedFromSurah, parsedToSurah, parsedFromAyah, parsedToAyah);

        if (audioUrls.length === 0) {
            return res.status(404).json({ message: "No audio found for the specified range" });
        }

        res.json({ audioUrls });
    } catch (error) {
        console.error("Error fetching range audio:", error);
        res.status(500).json({ error: "Failed to fetch audio for the range", details: error.message });
    }
}; */

/**
 * Fetch audio for a range of Surahs and Ayahs from local storage
 */
/* const getAudioForRange = (recitationId, fromSurah, toSurah, fromAyah, toAyah) => {
    let audioUrls = [];

    for (let surah = fromSurah; surah <= toSurah; surah++) {
        const startVerse = surah === fromSurah ? fromAyah : 1;
        const endVerse = surah === toSurah ? toAyah : 286; // Maximum Ayahs fallback

        for (let ayah = startVerse; ayah <= endVerse; ayah++) {
            // Format Surah & Ayah numbers to 3-digit format (e.g., Surah 2 → "002", Ayah 1 → "001")
            const formattedSurah = surah.toString().padStart(3, "0");
            const formattedAyah = ayah.toString().padStart(3, "0");
            const audioFileName = `${formattedSurah}${formattedAyah}.mp3`;
            const audioFilePath = path.join(AUDIO_BASE_PATH, recitationId.toString(), audioFileName);

            console.log(`Checking file: ${audioFilePath}`);

            if (fs.existsSync(audioFilePath)) {
                // Modify this URL structure to match your server's static file hosting
                const audioUrl = `/data/audio-ayat/${recitationId}/${audioFileName}`;
                audioUrls.push(audioUrl);
            }
        }
    }

    return audioUrls;
}; */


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


// need to get the data from this path "data/audio/numberOfReciter/numberOfSuran.mp3" instead of the api 
/* 
return this response 
{
    "surahId": 1,
    "recitationId": 3,
    "audioUrls": [
        "https://download.quranicaudio.com/qdc/abdurrahmaan_as_sudais/murattal/1.mp3"
    ]
}

the url will be file data
*/


const getAudioSurah = async (req, res) => {
    const { reciter, surahNumber } = req.params;
    let array = []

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
        // res.json({ surahId, recitationId, audioUrls });
        array.push(audioFile.audio_url)
        res.json({
            surahId: parseInt(surahNumber),
            recitationId: parseInt(reciter),
            audioUrls: array
        });

    } catch (error) {
        console.error("Error fetching Surah audio:", error);
        res.status(500).json({
            error: "Failed to fetch Surah audio",
            details: error.message || "Unknown error"
        });
    }
};

/**
 * API Endpoint to return a Surah's audio from local files.
 */
/* const getAudioSurah = async (req, res) => {
    const reciterId = parseInt(req.params.reciter);
    const surahId = parseInt(req.params.surahNumber);
    const AUDIO_BASE_PATH = path.join(__dirname, "../data/audio");

    if (isNaN(reciterId) || isNaN(surahId)) {
        return res.status(400).json({ error: "Invalid Reciter ID or Surah Number" });
    }

    try {
        const surahFormatted = surahId.toString().padStart(3, "0");
        const audioFileName = `${surahFormatted}.mp3`; // Surah number as filename (e.g., 2.mp3)
        const audioFilePath = path.join(AUDIO_BASE_PATH, reciterId.toString(), audioFileName);

        console.log(`Checking file: ${audioFilePath}`);

        // Check if the file exists
        if (!fs.existsSync(audioFilePath)) {
            return res.status(404).json({ error: "Audio file not found" });
        }

        // Build the local URL (Modify based on your API structure)
        const audioUrl = `/data/audio/${reciterId}/${surahFormatted}.mp3`;

        res.json({
            surahId,
            recitationId: reciterId,
            audioUrls: [audioUrl] // Returning as an array
        });

    } catch (error) {
        console.error("Error fetching Surah audio:", error);
        res.status(500).json({
            error: "Failed to fetch Surah audio",
            details: error.message || "Unknown error"
        });
    }
}; */



module.exports = {
    QuranPageDetails,
    QuranAudio,
    QuranAjzaa,
    QuranAhzab,
    QuranAyahDetails,
    getSurahAudioFull,
    QuranSurah,
    getAudioSurah,
    getRangeAudioFull
}


/* 
 Sort Ayahs correctly → Surah-wise & Ayah-wise order (not random).
✅ Maintain correct sequence → The first Ayah in Surah 1 should appear before the last Ayah in Surah 114.
✅ Ensure parallel requests don't break order → Since Promise.allSettled() resolves out of order, we must store & sort results properly.
*/


