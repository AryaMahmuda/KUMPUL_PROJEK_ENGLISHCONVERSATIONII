class AudioService {
    constructor() {
        this.recognition = null;
        this.isRecording = false;
        this.fullTranscript = ""; 
        this.enableVoiceInputs(); // Buka gembok input agar bisa diedit manual
        this.initSpeechRecognition();
    }

    enableVoiceInputs() {
        // Hapus atribut 'disabled' secara dinamis agar teks bisa diedit
        const inputs = document.querySelectorAll('#state-voice input[type="text"]');
        const sendBtn = document.querySelector('#state-voice button'); // Ambil tombol pesawat kertas

        inputs.forEach(input => {
            input.disabled = false;
            input.classList.remove('cursor-not-allowed');
            input.placeholder = "Speak or edit your text here...";

            // Tambahkan sensor untuk tombol Enter
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault(); // Cegah sifat bawaan browser
                    if (sendBtn) sendBtn.click(); // Simulasikan klik pada tombol kirim
                }
            });
        });
    }

    initSpeechRecognition() {
        // Cek dukungan browser terhadap Web Speech API
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        
        if (!SpeechRecognition) {
            console.warn("Web Speech API tidak didukung di browser ini. Fitur Mic dinonaktifkan.");
            return;
        }

        this.recognition = new SpeechRecognition();
        this.recognition.continuous = true; // Terus merekam sampai dihentikan pengguna
        this.recognition.interimResults = true; // Tampilkan hasil sementara saat berbicara
        this.recognition.lang = 'en-US'; // Set bahasa ke Inggris

        // Event saat suara berhasil diubah menjadi teks
        this.recognition.onresult = (event) => {
            let interimTranscript = '';
            let currentFinal = '';

            // Looping untuk memisahkan hasil yang sudah "Final" dan "Interim"
            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    currentFinal += event.results[i][0].transcript;
                } else {
                    interimTranscript += event.results[i][0].transcript;
                }
            }

            // Jika ada kata yang sudah final, simpan ke penampung permanen
            if (currentFinal) {
                this.fullTranscript += currentFinal + ' ';
            }

            // Gabungkan teks yang sudah final dengan teks yang masih diproses
            const displayText = this.fullTranscript + interimTranscript;
            
            // Masukkan teks hasil gabungan ke kotak input
            const inputs = document.querySelectorAll('#state-voice input[type="text"]');
            inputs.forEach(input => {
                input.value = displayText;
                // Buat teks lebih tegas warnanya saat ada isinya
                input.classList.remove('text-navy/40');
                input.classList.add('text-navy');
            });
        };

        // Event saat perekaman berhenti otomatis
        this.recognition.onend = () => {
            if (this.isRecording) {
                this.stopRecording();
            }
        };

        this.recognition.onerror = (event) => {
            console.error("Speech Recognition Error:", event.error);
            this.stopRecording();
            
            if (event.error === 'not-allowed') {
                Swal.fire({
                    icon: 'error',
                    title: 'Mic Access Denied',
                    text: 'Silakan izinkan akses mikrofon pada browser Anda untuk menggunakan fitur ini.',
                    confirmButtonColor: '#071952'
                });
            }
        };
    }

    toggleRecording() {
        if (!this.recognition) return;

        if (this.isRecording) {
            this.stopRecording();
        } else {
            this.startRecording();
        }
    }

    startRecording() {
        try {
            // SINKRONISASI: Ambil teks yang mungkin baru saja diedit manual oleh user
            let existingText = "";
            const inputs = document.querySelectorAll('#state-voice input[type="text"]');
            inputs.forEach(input => {
                if (input.value) existingText = input.value;
            });

            // Lanjutkan memori dari teks yang sudah ada di kotak input
            this.fullTranscript = existingText ? existingText.trim() + " " : "";

            this.recognition.start();
            this.isRecording = true;
            
            // Ubah UI Tombol Mic menjadi warna merah berkedip tanda merekam
            const micBtn = document.getElementById('mic-main-btn');
            if (micBtn) {
                micBtn.classList.remove('bg-white');
                micBtn.classList.add('bg-red-500', 'animate-pulse');
                micBtn.querySelector('i').classList.remove('text-navy');
                micBtn.querySelector('i').classList.add('text-white');
            }
        } catch (error) {
            console.error("Gagal memulai perekaman:", error);
        }
    }

    stopRecording() {
        if (!this.isRecording) return;
        
        this.recognition.stop();
        this.isRecording = false;

        // Kembalikan UI Tombol Mic ke desain Retro semula
        const micBtn = document.getElementById('mic-main-btn');
        if (micBtn) {
            micBtn.classList.remove('bg-red-500', 'animate-pulse');
            micBtn.classList.add('bg-white');
            micBtn.querySelector('i').classList.remove('text-white');
            micBtn.querySelector('i').classList.add('text-navy');
        }
    }
}

// Inisialisasi service secara global agar bisa dipanggil dari main.js
window.audioService = new AudioService();