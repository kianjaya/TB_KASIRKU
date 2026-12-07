/* ==========================================================================
   TB. Kian Jaya POS — Konfigurasi Endpoint Backend (GAS Pure REST API)
   ATURAN KEAMANAN (R11): Hanya simpan URL /exec di sini.
   DILARANG menaruh API Key, Token Fonnte, atau Secret apa pun di frontend!
   ========================================================================== */
window.APP_CONFIG = {
  GAS_URL: 'https://script.google.com/macros/s/AKfycbzHP6_zKtmnhnMQANohBVnhbftodm8O29H0yY_03uLTQrfz4lzPrySDdyo9ZD_bYlvmTw/exec'
};
window.KASIR_API = window.APP_CONFIG.GAS_URL;