# EmeraldVault — Personal Finance & Digital Banking Tracker

Aplikasi manajemen keuangan pribadi berbasis **Virtual Envelope Pool** dengan antarmuka digital banking modern (Emerald & Slate Luxury), transaksi 3-langkah tanpa memerlukan nomor rekening, kalkulator deposito bersih pajak 20%, dashboard piutang & talangan (*Waterfall Payoff*), cetak struk PNG via HTML5 Canvas, serta keamanan 6-Digit PIN + Recovery Code.

## Cara Menjalankan Lokal
1. Pastikan Node.js v18+ terpasang.
2. Jalankan perintah berikut di terminal:
   ```bash
   npm install
   npm run dev
   ```

## Cara Upload ke GitHub & Deploy ke Vercel
1. Buat repository baru di GitHub (misalnya `emerald-vault`).
2. Unggah seluruh file (`package.json`, `vite.config.js`, `index.html`, `README.md`, dan folder `src/`).
3. Masuk ke [Vercel](https://vercel.com), klik **Add New Project**, pilih repository `emerald-vault`, dan klik **Deploy** (Framework Preset: `Vite` terdeteksi otomatis).
