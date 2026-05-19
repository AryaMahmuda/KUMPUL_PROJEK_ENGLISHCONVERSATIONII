let conversationHistory = [];
let turnCount = 0;

async function generateAiReply() {
    // Ambil konteks sistem yang disimpan di index.html (localStorage)
    const sessionData = JSON.parse(localStorage.getItem('active_roleplay_session'));
    const systemContext = sessionData ? sessionData.aiContext : "Act as a helpful assistant.";

    try {
        showTypingIndicator();

        // Kirim history dan context ke Api_Gem.js
        const aiTextResponse = await fetchGeminiResponse(conversationHistory, systemContext);

        removeTypingIndicator();

        // Simpan balasan AI ke history
        conversationHistory.push({ role: "model", parts: [{ text: aiTextResponse }] });

        // Tampilkan di UI
        appendBubbleChat('ai', aiTextResponse);

    } catch (error) {
        removeTypingIndicator();
        console.error("Error Detail:", error);
        appendBubbleChat('ai', "System Error: " + error.message);
    } finally {
        const input = document.getElementById('keyboard-input');
        if (input) {
            input.disabled = false;
            input.focus();
        }
    }
}

// Di dalam main.js (saat halaman dimuat)
document.addEventListener('DOMContentLoaded', () => {
    const sessionData = JSON.parse(localStorage.getItem('active_roleplay_session'));

    if (sessionData && sessionData.starter === 'ai') {
        // AI harus memulai duluan
        // Kita panggil fungsi khusus sapaan AI
        generateAiReplyWithGreeting();
    }
});

async function generateAiReplyWithGreeting() {
    // Panggil API dengan instruksi khusus untuk menyapa duluan
    // Atau kirim pesan "Hello" ke API agar AI membalas
    conversationHistory.push({ role: "user", parts: [{ text: "Hello, let's start the roleplay." }] });
    await generateAiReply();
}
function handleUserMessage() {
    const input = document.getElementById('keyboard-input');
    const text = input.value.trim();

    if (!text) return;

    // Tampilkan di UI
    appendBubbleChat('user', text);

    // Simpan ke History (Format wajib Google: role user)
    conversationHistory.push({ role: "user", parts: [{ text: text }] });

    input.value = '';
    input.disabled = true;

    // Minta AI balas
    generateAiReply();
}

document.addEventListener('DOMContentLoaded', () => {
    const inputField = document.getElementById('keyboard-input');
    const sendBtn = document.querySelector('#state-keyboard button'); // Ambil button di state-keyboard

    if (sendBtn) {
        sendBtn.onclick = handleUserMessage;
    }

    if (inputField) {
        inputField.onkeypress = (e) => {
            if (e.key === 'Enter') handleUserMessage();
        };
    }

    // Load Judul Skenario secara dinamis
    const sessionData = JSON.parse(localStorage.getItem('active_roleplay_session'));
    const titleEl = document.getElementById('scenario-title');
    if (sessionData && titleEl) {
        titleEl.textContent = sessionData.scenarioTitle;
    }
});

// Tambahan di JS/main.js

function handleVoiceModeSend() {
    // Ambil input text dari Voice Mode (kita ambil yang versi desktop atau mobile yang sedang aktif)
    const inputs = document.querySelectorAll('#state-voice input[type="text"]');
    let textToSend = "";

    inputs.forEach(input => {
        if (input.value.trim() !== "") {
            textToSend = input.value.trim();
        }
    });

    if (!textToSend) return;

    // Tampilkan di UI Chat
    appendBubbleChat('user', textToSend);

    // Simpan ke History internal
    conversationHistory.push({ role: "user", parts: [{ text: textToSend }] });

    // Kosongkan kembali input di Voice Mode
    inputs.forEach(input => {
        input.value = '';
        input.classList.remove('text-navy');
        input.classList.add('text-navy/40');
    });

    // Pastikan mic berhenti merekam setelah pesan dikirim
    if (window.audioService) {
        window.audioService.stopRecording();
    }

    // Naikkan turn count untuk memicu notifikasi evaluasi mengambang nanti
    turnCount++;
    if (turnCount >= 3) {
        const notice = document.getElementById('floating-notice');
        if (notice) notice.classList.remove('hidden');
    }

    // Minta AI balas
    generateAiReply();
}

// Pasang Event Listener untuk tombol di dalam DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
    // 1. Sambungkan Tombol Mic ke AudioService
    const micBtn = document.getElementById('mic-main-btn');
    if (micBtn) {
        micBtn.onclick = () => {
            if (window.audioService) window.audioService.toggleRecording();
        };
    }

    // 2. Sambungkan Tombol Kirim (Pesawat Kertas) di Voice Mode
    const voiceSendBtn = document.querySelector('#state-voice button');
    if (voiceSendBtn) {
        voiceSendBtn.onclick = handleVoiceModeSend;
    }

    // 3. Tambahan opsional: Jika pengguna menekan Enter saat fokus di Voice Mode (meskipun disabled browser, beberapa browser mengizinkan keypress jika dimanipulasi)
    inputs = document.querySelectorAll('#state-voice input[type="text"]');
    inputs.forEach(input => {
        input.onkeypress = (e) => {
            if (e.key === 'Enter') handleVoiceModeSend();
        };
    });
});



// Membuka overlay dan memicu AI Analysis
async function openEvaluation() {
    toggleEval(true);
    const container = document.getElementById('eval-cards-container');

    // Jika data evaluasi sudah ada (cache), tampilkan langsung
    if (window.finalEvalData) {
        renderEvalSummary(window.finalEvalData.feedback);
        renderEvalCards(window.finalEvalData.feedback);
        return;
    }

    container.innerHTML = '<p class="text-center font-bold text-navy animate-pulse">Analyzing conversation...</p>';

    // Filter out initial greeting message
    const userMessages = conversationHistory.filter(h => h.role === 'user' && h.parts[0].text !== "Hello, let's start the roleplay.").map(h => h.parts[0].text);
    
    // New detailed prompt for professional evaluation
    const prompt = `You are a professional English Language Evaluator. Analyze these ${userMessages.length} student responses from a roleplay: ${JSON.stringify(userMessages)}.

    SCORING RULES:
    1. PERFECT: Correct grammar and vocabulary. Minor errors in capitalization, punctuation, or spacing are ALLOWED and should be marked as PERFECT. Correct use of slang/informal English is PERFECT.
    2. NOT BAD: Responses with typos, spelling mistakes, or slightly awkward but understandable informal phrases.
    3. NEED IMPROVEMENT: Major grammatical errors, incorrect word choices, or misused slang.

    FINAL RATING SCALE:
    - 90-100 (A): Mostly Perfect responses.
    - 80-89 (B): Mix of Perfect and Not Bad.
    - 70-79 (C): Several Not Bad or some Need Improvement.
    - 60-69 (D): Mostly Need Improvement.
    - 0-59 (E): Very poor or off-topic.

    Return ONLY a JSON object: 
    { 
        "score": number, 
        "grade": "A"|"B"|"C"|"D"|"E", 
        "feedback": [
            { 
                "original": "original text", 
                "status": "PERFECT"|"NOT BAD"|"NEED IMPROVEMENT", 
                "correction": "natural correction" 
            }
        ] 
    }`;

    try {
        // Panggil fungsi khusus JSON
        const response = await fetchStructuredAnalysis(prompt);
        
        const data = JSON.parse(response);
        window.finalEvalData = data; 
        
        // Render Summary
        renderEvalSummary(data.feedback);
        // Render Cards
        renderEvalCards(data.feedback);
    } catch (err) {
        console.error("Eval Error:", err);
        container.innerHTML = `<p class="text-red-500 font-bold p-4">Error: Analysis failed. Please try again.</p>`;
    }
}
function renderEvalSummary(feedback) {
    const counts = { 'PERFECT': 0, 'NOT BAD': 0, 'NEED IMPROVEMENT': 0 };
    feedback.forEach(f => {
        if (f.status === 'PERFECT') counts['PERFECT']++;
        else if (f.status === 'NOT BAD') counts['NOT BAD']++;
        else counts['NEED IMPROVEMENT']++;
    });

    const summaryHTML = `
        <div class="flex justify-center gap-4 mb-4 font-black">
            <span class="text-green-600">🟢Perfect : ${counts['PERFECT']}</span>
            <span class="text-yellow-600">🟡Not Bad : ${counts['NOT BAD']}</span>
            <span class="text-red-600">🔴Improved : ${counts['NEED IMPROVEMENT']}</span>
        </div>
    `;
    const container = document.getElementById('eval-cards-container');
    container.innerHTML = summaryHTML + '<div id="eval-scroll-area" class="h-80 overflow-y-auto pr-2 space-y-4"></div>';
}

function renderEvalCards(feedback) {
    const scrollContainer = document.getElementById('eval-scroll-area');
    
    feedback.forEach((item, index) => {
        // Penentuan warna latar label
        const bgColors = {
            'PERFECT': 'bg-retroGreen',
            'NOT BAD': 'bg-retroYellow',
            'NEED IMPROVEMENT': 'bg-red-300'
        };
        const color = bgColors[item.status] || 'bg-gray-200';

        scrollContainer.innerHTML += `
            <div class="border-4 border-navy rounded-2xl shadow-[4px_4px_0_0_#071952] overflow-hidden">
                <div class="flex items-center p-2 border-b-4 border-navy ${color}">
                    <div class="bg-navy text-white font-black px-2 mr-2">${index + 1}</div>
                    <p class="text-[10px] font-extrabold uppercase text-navy tracking-widest">YOUR RESPONSE : (${item.status})</p>
                </div>
                <div class="p-3 bg-white">
                    <p class="font-bold text-navy border-b-2 border-navy/20 pb-2 mb-2 italic">"${item.original}"</p>
                    ${item.status !== 'PERFECT' ? `
                        <p class="text-[10px] font-extrabold text-navy/70 uppercase tracking-widest">Better Said like this :</p>
                        <p class="font-bold text-teal">${item.correction}</p>
                    ` : ''}
                </div>
            </div>
        `;
    });
}

function toggleEval(show) {
    document.getElementById('EVALUATIONSIDE').classList.toggle('translate-y-full', !show);
}

function showRatingModal() {
     // Tambahkan pengecekan data
    if (!window.finalEvalData) {
        Swal.fire("Wait", "Analysis is still loading or failed.", "warning");
        return;
    }
    const d = window.finalEvalData;
    
    let category = 'NEED IMPROVEMENT';
    let colorClass = 'bg-red-300';
    if (d.grade === 'A') { category = 'PERFECT'; colorClass = 'bg-retroGreen'; }
    else if (d.grade === 'B') { category = 'NOT BAD'; colorClass = 'bg-retroYellow'; }

    Swal.fire({
        showConfirmButton: false,
        html: `
            <div class="text-center space-y-4 font-sans py-4">
                <div class="inline-block px-4 py-1 border-2 border-navy font-black text-xs tracking-widest ${colorClass}">
                    ${category}
                </div>
                <h3 class="font-black text-gray-400 text-sm uppercase tracking-tighter">Your Rating</h3>
                <div class="text-7xl font-black text-navy">${d.grade}</div>
                <div class="text-2xl font-bold text-navy/60">${d.score}</div>
                <div class="flex flex-col gap-2 mt-4 pt-4 border-t-2 border-navy/10">
                    <button class="w-full bg-navy text-white border-2 border-navy py-3 rounded-xl font-bold hover:bg-lightteal transition-all" onclick="showDetailModal()">Detail</button>
                    <button class="w-full bg-white text-navy border-2 border-navy py-3 rounded-xl font-bold hover:bg-gray-100 transition-all" onclick="Swal.close()">Ok</button>
                </div>
            </div>
        `
    });
}

function showDetailModal() {
    Swal.fire({
        title: 'Rating Scale',
        html: '<div class="text-left font-mono">A = 90-100 (PERFECT)<br>B = 80-89 (NOT BAD)<br>C = 70-79 (NEED IMPROVMENT)<br>D = 60-69 (NEED IMPROVMENT)<br>E = 0-59 (NEED IMPROVMENT)</div>',
        showCloseButton: true
    });
}