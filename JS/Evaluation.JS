document.addEventListener('DOMContentLoaded', async () => {
    const history = JSON.parse(localStorage.getItem('final_chat_history'));
    if (!history) return window.location.href = 'index.html';

    // 1. Kirim ke Gemini untuk dianalisa
    const analysis = await getAiAnalysis(history);

    // 2. Tampilkan Hasil
    renderEvaluation(analysis);
});

async function getAiAnalysis(history) {
    const prompt = `Analyze this conversation. Return ONLY valid JSON: 
    { "score": number, "grade": "string", "feedback": [{ "original": "...", "correction": "...", "status": "PERFECT/NEED IMPROVEMENT" }] }
    Conversation: ${JSON.stringify(history)}`;

    // Gunakan fungsi fetchGeminiResponse yang sudah kita buat sebelumnya
    const rawResponse = await fetchGeminiResponse([{role: "user", parts: [{text: prompt}]}], "You are a strict English teacher.");
    return JSON.parse(rawResponse);
}

function renderEvaluation(data) {
    document.getElementById('loading-eval').classList.add('hidden');
    const container = document.getElementById('evaluation-list');
    container.classList.remove('hidden');

    data.feedback.forEach((item, index) => {
        const card = document.createElement('div');
        card.className = "bg-white border-2 border-navy p-5 rounded-xl shadow-[4px_4px_0_0_#071952] flex gap-4";
        card.innerHTML = `
            <div class="bg-navy text-white font-bold w-10 h-10 flex items-center justify-center rounded-full shrink-0">${index + 1}</div>
            <div>
                <p class="text-xs font-bold text-navy/70 uppercase mb-1">Your Response (${item.status})</p>
                <p class="font-bold text-navy mb-3 italic">"${item.original}"</p>
                <p class="text-xs font-bold text-teal uppercase mb-1">Better said:</p>
                <p class="font-bold text-teal">${item.correction}</p>
            </div>
        `;
        container.appendChild(card);
    });

    // Setup Rating Modal
    document.getElementById('btn-rating').onclick = () => {
        Swal.fire({
            title: `Your Grade: ${data.grade}`,
            html: `<div class="text-4xl font-extrabold text-navy">${data.score}</div>`,
            icon: data.score > 70 ? 'success' : 'warning',
            confirmButtonText: 'Close'
        });
    };
}