// 1. FUNGSI TOGGLE KEYBOARD / VOICE
function toggleInputMode(mode) {
    const stateVoice = document.getElementById('state-voice');
    const stateKeyboard = document.getElementById('state-keyboard');
    
    if (mode === 'keyboard') {
        stateVoice.classList.add('hidden');
        stateKeyboard.classList.remove('hidden');
        document.getElementById('keyboard-input').focus();
    } else {
        stateKeyboard.classList.add('hidden');
        stateVoice.classList.remove('hidden');
    }
}

// 2. FUNGSI TRIGGER EVALUASI AKHIR
function triggerEvaluationState() {
    // Sembunyikan notifikasi mengambang
    document.getElementById('floating-notice').classList.add('hidden');
    
    // Sembunyikan semua input area (Voice & Keyboard)
    document.getElementById('state-voice').classList.add('hidden');
    document.getElementById('state-keyboard').classList.add('hidden');
    
    // Munculkan tombol kuning raksasa untuk evaluasi
    document.getElementById('state-eval').classList.remove('hidden');
}

// 3. FUNGSI KONFIRMASI KEMBALI KE MENU UTAMA (SweetAlert)
function confirmGoBack() {
    Swal.fire({
        title: '<span class="font-extrabold text-navy tracking-wide">Are you sure?</span>',
        text: "Returning to the Main Menu will not get a Conversation Evaluation.",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Go Back',
        cancelButtonText: 'Stay Here',
        confirmButtonColor: '#0B666A', // Teal
        cancelButtonColor: '#FDE047',  // Retro Yellow
        customClass: {
            popup: 'rounded-2xl border-4 border-navy shadow-[8px_8px_0_0_#071952] bg-white',
            confirmButton: 'rounded-xl text-sm px-5 py-3 font-extrabold border-2 border-navy shadow-[3px_3px_0_0_#071952] hover:-translate-y-0.5 transition-transform uppercase',
            cancelButton: 'rounded-xl text-sm px-5 py-3 text-navy font-extrabold border-2 border-navy shadow-[3px_3px_0_0_#071952] hover:-translate-y-0.5 transition-transform uppercase'
        }
    }).then((result) => {
        if (result.isConfirmed) {
            // Reset evaluation data cache
            window.finalEvalData = null;
            window.location.href = 'index.html';
        }
    });
}

// 4. FUNGSI TEXT-TO-SPEECH UNTUK BUBBLE AI
function speakAiText(btnElement) {
    // Cek apakah browser mendukung fitur suara
    if (!('speechSynthesis' in window)) {
        Swal.fire({ icon: 'error', title: 'Oops...', text: 'Browser Anda tidak mendukung fitur Text-to-Speech.'});
        return;
    }

    // Ambil teks asli yang sudah disembunyikan di atribut data-text (didecode agar aman dari kutip)
    const text = decodeURIComponent(btnElement.getAttribute('data-text'));
    const icon = btnElement.querySelector('i');

    // Jika sistem sedang bersuara, HENTIKAN (Toggle Stop)
    if (window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
        
        // Reset semua icon speaker di layar menjadi normal
        document.querySelectorAll('.btn-speaker i').forEach(el => {
            el.className = 'ph ph-speaker-high text-xl text-navy';
        });

        // Jika tombol yang diklik adalah tombol yang sedang aktif, cukup hentikan saja
        if (btnElement.classList.contains('is-speaking')) {
            btnElement.classList.remove('is-speaking');
            return;
        }
    }

    // Buat objek suara baru
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US'; // Bahasa Inggris
    utterance.rate = 0.95; // Sedikit diperlambat agar lebih jelas untuk latihan
    utterance.pitch = 1.0;

    // Saat AI mulai berbicara (Ubah icon jadi tombol stop merah berkedip)
    utterance.onstart = () => {
        btnElement.classList.add('is-speaking');
        icon.className = 'ph ph-stop-circle text-xl text-red-500 animate-pulse';
    };

    // Saat AI selesai berbicara (Kembalikan icon seperti semula)
    utterance.onend = () => {
        btnElement.classList.remove('is-speaking');
        icon.className = 'ph ph-speaker-high text-xl text-navy';
    };

    utterance.onerror = () => {
        btnElement.classList.remove('is-speaking');
        icon.className = 'ph ph-speaker-high text-xl text-navy';
    };

    // Mainkan suaranya!
    window.speechSynthesis.speak(utterance);
}

// 5. RENDER BUBBLE CHAT KE LAYAR
function appendBubbleChat(role, text) {
    const chatContainer = document.getElementById('chat-container');
    const sessionData = JSON.parse(localStorage.getItem('active_roleplay_session'));
    const isUser = role === 'user';
    
    // Tentukan label nama
    let senderLabel = isUser ? "You" : "AI";
    if (sessionData) {
        senderLabel = isUser ? `${sessionData.userRole} (You)` : `${sessionData.aiRole} (AI)`;
    }

    const bubbleDiv = document.createElement('div');
    
    if (isUser) {
        // Style untuk User (Kanan, Mint)
        bubbleDiv.className = "flex flex-col items-end self-end max-w-[85%] ml-auto mt-4 transition-all animate-fade-in-up";
        bubbleDiv.innerHTML = `
            <span class="text-[10px] font-bold text-navy mb-1 mr-1 uppercase">${senderLabel}</span>
            <div class="bg-mint border-2 border-navy p-3 text-sm text-navy shadow-[4px_4px_0_0_#071952] rounded-bl-xl rounded-tl-xl rounded-tr-xl">
                ${text}
            </div>
        `;
    } else {
        // Style untuk AI (Kiri, Putih) + DITAMBAHKAN TOMBOL SPEAKER
        // Teks dienkripsi dengan encodeURIComponent agar tanda kutip (') tidak merusak HTML
        const safeText = encodeURIComponent(text);

        bubbleDiv.className = "flex flex-col items-start max-w-[90%] md:max-w-[85%] mt-4 transition-all animate-fade-in-up";
        bubbleDiv.innerHTML = `
            <span class="text-[10px] font-bold text-navy mb-1 ml-1 uppercase">${senderLabel}</span>
            <div class="flex items-center gap-2 md:gap-3">
                <div class="bg-white border-2 border-navy p-3 text-sm text-navy shadow-[4px_4px_0_0_#071952] rounded-br-xl rounded-tr-xl rounded-tl-xl">
                    ${text}
                </div>
                
                <!-- TOMBOL SPEAKER RETRO -->
                <button onclick="speakAiText(this)" data-text="${safeText}" class="btn-speaker p-2 bg-retroYellow border-2 border-navy rounded-full shadow-[2px_2px_0_0_#071952] hover:-translate-y-0.5 active:translate-y-0 active:shadow-none transition-all flex-shrink-0 focus:outline-none">
                    <i class="ph ph-speaker-high text-xl text-navy"></i>
                </button>
            </div>
        `;
    }

    chatContainer.appendChild(bubbleDiv);
    
    // Auto Voice for AI
    if (!isUser) {
        const speakerBtn = bubbleDiv.querySelector('.btn-speaker');
        if (speakerBtn) {
            setTimeout(() => speakAiText(speakerBtn), 500);
        }
    }

    // Auto Scroll ke bawah
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

// Helper to disable/enable conversation inputs
function toggleAllInputs(isDisabled) {
    const keyboardInput = document.getElementById('keyboard-input');
    const micBtn = document.getElementById('mic-main-btn');
    const voiceInputs = document.querySelectorAll('#state-voice input[type="text"]');
    const paperPlaneBtns = document.querySelectorAll('#state-voice button, #state-keyboard button');
    
    if (keyboardInput) keyboardInput.disabled = isDisabled;
    if (micBtn) {
        micBtn.disabled = isDisabled;
        micBtn.style.opacity = isDisabled ? '0.5' : '1';
        micBtn.style.pointerEvents = isDisabled ? 'none' : 'auto';
    }
    
    voiceInputs.forEach(input => {
        input.disabled = isDisabled;
    });

    paperPlaneBtns.forEach(btn => {
        btn.disabled = isDisabled;
        btn.style.opacity = isDisabled ? '0.5' : '1';
        btn.style.pointerEvents = isDisabled ? 'none' : 'auto';
    });
}

// 6. FUNGSI MENAMPILKAN ANIMASI AI SEDANG MENGETIK (TITIK 3)
function showTypingIndicator() {
    toggleAllInputs(true);
    const chatContainer = document.getElementById('chat-container');
    const bubbleDiv = document.createElement('div');
    
    bubbleDiv.id = 'typing-indicator'; // ID khusus agar mudah dihapus nanti
    bubbleDiv.className = "flex flex-col items-start max-w-[85%] mt-4 transition-all animate-fade-in-up";
    
    bubbleDiv.innerHTML = `
        <span class="text-[10px] font-bold text-navy mb-1 ml-1 uppercase">AI is typing...</span>
        <div class="bg-white border-2 border-navy p-4 text-sm text-navy shadow-[4px_4px_0_0_#071952] rounded-br-xl rounded-tr-xl rounded-tl-xl flex items-center space-x-2">
            <div class="w-2 h-2 bg-navy rounded-full animate-bounce" style="animation-delay: 0s"></div>
            <div class="w-2 h-2 bg-navy rounded-full animate-bounce" style="animation-delay: 0.15s"></div>
            <div class="w-2 h-2 bg-navy rounded-full animate-bounce" style="animation-delay: 0.3s"></div>
        </div>
    `;

    chatContainer.appendChild(bubbleDiv);
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

// 7. FUNGSI MENGHAPUS ANIMASI TYPING
function removeTypingIndicator() {
    const typingIndicator = document.getElementById('typing-indicator');
    if (typingIndicator) {
        typingIndicator.remove();
    }
    toggleAllInputs(false);
}