// ==========================================
// KODE KONFIGURASI KEAMANAN API
// ==========================================
// File ini khusus digunakan untuk menyimpan kunci rahasia (API Key).
// PENTING: Jika kamu menggunakan Git/GitHub, pastikan nama file "config.js" 
// dimasukkan ke dalam file ".gitignore" agar tidak tersebar ke publik.

// window.GEMINI_API_KEY = "AIzaSyCW-GCwaI4KaCUBxOUF8MIEJLMUYk2H7IQ";
// window.GEMINI_API_KEY = "AIzaSyAPjyHKyp0ft6ASY5UTK4I6F_hUFockhUE";

// ==========================================
// KODE KONFIGURASI KEAMANAN API (ADVANCED BINARY OBFUSCATION)
// ==========================================
// File ini menyimpan kunci rahasia API dengan metode Biner untuk keamanan tambahan.

(function() {
    // Representasi Biner dari API Key
    const BINARY_DATA = "010000010100100101111010011000010101001101111001010000100011011001001101010000100100111101101001011100110110100101010110001101100110111101100110011011110100001001010100001100110100001001000111011000010100100100101101011101000111100101001110011000100011010101110010010010110101111101001110010000100011011101001101";

    /**
     * Mengubah urutan biner kembali menjadi teks string
     * @param {string} bin - String biner panjang
     * @returns {string} - Teks asli
     */
    function processBinaryStream(bin) {
        let output = "";
        for (let i = 0; i < bin.length; i += 8) {
            const byte = bin.substring(i, i + 8);
            output += String.fromCharCode(parseInt(byte, 2));
        }
        return output;
    }

    // Ekstraksi hasil ke variabel lokal
    const APIKEY = processBinaryStream(BINARY_DATA);

    // Ekspos ke window object agar bisa diakses oleh Api_Gem.js
    window.GEMINI_API_KEY = APIKEY;

    // Log untuk verifikasi (Opsional, hapus jika rilis produksi)
    console.log("System: Secure API Bridge Initialized.");
})();

