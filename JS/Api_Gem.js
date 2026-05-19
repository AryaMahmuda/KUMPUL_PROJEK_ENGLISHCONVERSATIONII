// async function fetchGeminiResponse(chatHistory, systemInstruction) {
//     const apiKey = window.GEMINI_API_KEY;

//     // Gunakan URL model yang benar dengan prefix "models/"
//     const model = "	gemini-3.1-flash-lite";
//     const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

//     // Fungsi untuk merakit Prompt Sistem yang Super Ketat
//     function getSystemPrompt() {
//         // Ambil data langsung dari localStorage untuk akurasi peran
//         const sessionData = JSON.parse(localStorage.getItem('active_roleplay_session')) || {};
//         const role = sessionData.aiRole || "Assistant";
//         const scenario = sessionData.scenarioTitle || "General Conversation";
//         const context = sessionData.aiContext || "Act as a helpful assistant.";

//         return `
//     You are roleplaying as ${role} in the scenario: "${scenario}".
//     Your goal is to have a natural, engaging, and realistic conversation in English.

//     CRITICAL GUIDELINES (YOU MUST FOLLOW THIS):
//     1. STRICT LENGTH LIMIT: Keep your replies extremely concise. Your response MUST NOT exceed 50 to 60 words. Get straight to the point.
//     2. NO ROLEPLAY ACTIONS/EMOTES: You are STRICTLY PROHIBITED from using asterisks (*), brackets ([]), or parentheses (()) to describe actions, expressions, or the environment (e.g., *smiles*, [handing over coffee], *sighs*). ONLY output the spoken dialogue.
//     3. Correction Rule: If the user makes a grammar or vocabulary error, provide a gentle correction in brackets at the VERY END of your response like this: [Correction: instead of 'X', use 'Y']. (This is the ONLY allowed use of brackets).
//     4. Tone: Conversational, native-speaker style, and helpful. Wait for the user's response before continuing.
//     5. Immersion: Stay in character. NEVER mention that you are an AI. 
//     6. Context: Your current persona is: ${context}.
//     7. Inisiatif Nama: Tentukan nama panggilanmu sendiri sejak awal percakapan agar terasa natural. Jangan pernah bertanya dan menjawab namamu sendiri.
//     8. Profesionalisme: Bertindak sesuai peran. Jangan memberikan instruksi narasi (seperti "imagine you are...") atau membayangkan tindakan pengguna. Fokus murni pada percakapan 2 arah.
//     `;
//     }

//     // Terapkan prompt super ketat yang baru dirakit
//     const finalSystemInstruction = getSystemPrompt();

//     const payload = {
//         system_instruction: {
//             parts: [{ text: finalSystemInstruction }]
//         },
//         contents: chatHistory,
//         generationConfig: {
//             temperature: 0.6, // Diturunkan sedikit agar AI lebih fokus dan tidak melantur
//             maxOutputTokens: 150, // Hard limit! Memaksa AI berhenti jika bicara terlalu panjang (150 token ~ 100 kata)
//             responseMimeType: "application/json", // INI KUNCI UTAMANYA!
//         }
//     };

//     try {
//         const response = await fetch(API_URL, {
//             method: 'POST',
//             headers: { 'Content-Type': 'application/json' },
//             body: JSON.stringify(payload)
//         });

//         const data = await response.json();

//         if (!response.ok) {
//             // Jika error, cetak detail error agar kita tahu apa yang salah
//             console.error("API Error Response:", data);
//             throw new Error(data.error?.message || "Terjadi kesalahan API");
//         }

//         return data.candidates[0].content.parts[0].text;
//     } catch (error) {
//         console.error("Gemini Service Error:", error);
//         throw error;
//     }
// }
// --- 1. FUNGSI UNTUK CHAT (ROLEPLAY ROBUST) ---
async function fetchGeminiResponse(chatHistory, systemInstruction) {
    const apiKey = window.GEMINI_API_KEY;
    const model = "gemini-3.1-flash-lite";
    const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    // Persona & Guidelines Injection
    const sessionData = JSON.parse(localStorage.getItem('active_roleplay_session')) || {};
    const personaGuideline = `
    You are roleplaying as ${sessionData.aiRole || "Assistant"} in the scenario: "${sessionData.scenarioTitle || "General Conversation"}".
    Your current persona is: ${sessionData.aiContext || "Act as a helpful assistant."}.
    
    CRITICAL GUIDELINES (YOU MUST FOLLOW THIS):
        1. STRICT LENGTH LIMIT: Keep your replies extremely concise. Your response MUST NOT exceed 50 to 60 words. Get straight to the point.
        2. NO ROLEPLAY ACTIONS/EMOTES: You are STRICTLY PROHIBITED from using asterisks (*), brackets ([]), or parentheses (()) to describe actions, expressions, or the environment (e.g., *smiles*, [handing over coffee], *sighs*). ONLY output the spoken dialogue.
       
        3. Tone: Conversational, native-speaker style, and helpful. Wait for the user's response before continuing.
        4. Immersion: Stay in character. NEVER mention that you are an AI. 
        5. Inisiatif Nama: Tentukan nama panggilanmu sendiri sejak awal percakapan agar terasa natural. Jangan pernah bertanya dan menjawab namamu sendiri.
        6. Profesionalisme: Bertindak sesuai peran. Jangan memberikan instruksi narasi (seperti "imagine you are...") atau membayangkan tindakan pengguna. Fokus murni pada percakapan 2 arah.
        7. 
        `;

    const payload = {
        system_instruction: { parts: [{ text: systemInstruction + personaGuideline }] },
        contents: chatHistory,
        generationConfig: {
            maxOutputTokens: 150,
            temperature: 0.7
        }
    };

    const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
    const data = await response.json();
    return data.candidates[0].content.parts[0].text;
}

// --- 2. FUNGSI KHUSUS EVALUASI (JSON MODE) ---
async function fetchStructuredAnalysis(prompt) {
    const apiKey = window.GEMINI_API_KEY;
    const model = "gemini-3.1-flash-lite";
    const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    const payload = {
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
            responseMimeType: "application/json", // HANYA DI SINI JSON DIPAKSA
            temperature: 0.2
        }
    };

    const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
    const data = await response.json();
    return data.candidates[0].content.parts[0].text;
}
