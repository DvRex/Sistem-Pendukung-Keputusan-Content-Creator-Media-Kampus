# SPK Pemilihan Content Creator Media Kampus (AHP & SAW)

Aplikasi **Sistem Pendukung Keputusan (SPK) Pemilihan Content Creator Media Kampus** ini dibuat menggunakan kombinasi dua metode populer, yaitu **AHP (Analytical Hierarchy Process)** dan **SAW (Simple Additive Weighting)**. Semua kalkulasi dilakukan secara dinamis langsung di sisi client (frontend).

Aplikasi ini ditujukan untuk mempermudah pengelola media kampus dalam menyeleksi dan mengevaluasi calon content creator terbaik secara objektif berdasarkan kriteria yang telah ditentukan.

---

## 🌟 Fitur Utama

- **Integrasi Metode AHP & SAW**:
  - **AHP**: Digunakan untuk menghitung bobot kriteria secara objektif melalui matriks perbandingan berpasangan (*pairwise comparison*) lengkap dengan deteksi Consistency Ratio ($CR < 0.10$).
  - **SAW**: Digunakan untuk melakukan normalisasi nilai alternatif dan merangking kandidat berdasarkan bobot kriteria dari AHP.
- **Manajemen Kriteria & Alternatif**: Tambah, edit, dan hapus kriteria atau kandidat alternatif secara fleksibel.
- **Analisis Sensitivitas**: Fitur interaktif untuk menganalisis bagaimana perubahan bobot kriteria memengaruhi posisi ranking alternatif secara real-time.
- **Visualisasi Grafik**: Diagram batang (*Bar Chart*) dan diagram radar (*Radar Chart*) interaktif menggunakan **Recharts** untuk mempermudah perbandingan skor akhir.
- **Ekspor Data**: Fitur ekspor hasil perankingan dan detail kalkulasi ke file **PDF** (menggunakan jsPDF & jsPDF-AutoTable) serta **Excel** (menggunakan SheetJS).
- **Penyimpanan Lokal**: Otomatis menyimpan semua data perubahan kriteria, alternatif, dan matriks ke **localStorage** browser Anda.
- **UI Modern & Responsif**: Tampilan bertema gelap (*dark mode*) yang memanjakan mata dengan pilihan aksen warna dinamis (Cyan, Indigo, Emerald, Amber, Rose, dll.).

---

## 📊 Kriteria & Alternatif Default

### Kriteria Penilaian
1. **C1 - Kreativitas (Benefit)**: Mengukur kualitas konsep dan keunikan ide konten.
2. **C2 - Jumlah Followers (Benefit)**: Mengukur jangkauan audiens calon kreator.
3. **C3 - Engagement (Benefit)**: Mengukur interaksi penonton (like, comment, share) pada konten terdahulu.
4. **C4 - Konsistensi Konten (Benefit)**: Mengukur ketepatan jadwal unggahan konten.
5. **C5 - Kemampuan Editing (Benefit)**: Mengukur keterampilan teknis produksi video/gambar.

### Alternatif Default (Kreator Asal Makassar)
- **A1**: Rijal Jamal
- **A2**: Anggu Batary
- **A3**: Arif Brata
- **A4**: Halifah Intania
- **A5**: Tumming & Abu

---

## 🛠️ Tech Stack

Aplikasi ini dibangun menggunakan teknologi modern berikut:
- **Core Framework**: [React 19](https://react.dev/)
- **Build Tool**: [Vite](https://vite.dev/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Charts**: [Recharts](https://recharts.org/)
- **Data Export**: [jsPDF](https://github.com/parallax/jsPDF), [jsPDF-AutoTable](https://github.com/simonbengtsson/jsPDF-AutoTable), dan [SheetJS (xlsx)](https://sheetjs.com/)

---

## 🚀 Cara Menjalankan Secara Lokal

Ikuti langkah-langkah berikut untuk menjalankan proyek di komputer lokal Anda:

### 1. Clone Repositori
```bash
git clone https://github.com/DvRex/Sistem-Pendukung-Keputusan-Content-Creator-Media-Kampus.git
cd Sistem-Pendukung-Keputusan-Content-Creator-Media-Kampus
```

### 2. Instal Dependensi
```bash
npm install
```

### 3. Jalankan Mode Development
```bash
npm run dev
```
Setelah dijalankan, buka browser Anda dan akses alamat `http://localhost:5173`.

### 4. Build untuk Produksi
```bash
npm run build
```
Perintah ini akan membuat folder `dist` yang berisi file HTML, CSS, dan JS statis yang siap dideploy ke layanan hosting seperti Vercel, Netlify, atau GitHub Pages.

---

## 🌐 Deployment (Vercel)

Aplikasi ini sudah dikonfigurasi dengan file `vercel.json` agar routing Single Page Application (SPA) berjalan dengan lancar saat dideploy ke **Vercel** tanpa ada masalah 404 ketika halaman direfresh.
