<div align="center">

<img src="public/icon-192.png" alt="Logo TaskSync Campus" width="96" height="96">

# TaskSync Campus

**Catat mata kuliah, tugas, dan deadline kuliahmu di satu tempat.**

Aplikasi web untuk mahasiswa. Buka, lihat tugas yang paling mendesak, perbarui progres, selesai.
Tanpa akun dan tanpa server: semua data tersimpan di browsermu sendiri.

![Next.js 16](https://img.shields.io/badge/Next.js-16-000?logo=nextdotjs)
![React 19](https://img.shields.io/badge/React-19-149eca?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?logo=tailwindcss&logoColor=white)
![Tests](https://img.shields.io/badge/tests-28_unit_%2B_16_e2e-1a7346)

</div>

<p align="center">
  <img src=".github/screenshots/beranda-desktop.png" alt="Beranda TaskSync Campus di laptop: ringkasan tugas terlambat, deadline hari ini, zona siaga, dan daftar tugas paling mendesak" width="820">
</p>

---

## Daftar isi

- [Fitur](#fitur)
- [Tampilan](#tampilan)
- [Panduan pemakaian](#panduan-pemakaian)
- [Data dan privasi](#data-dan-privasi)
- [Menjalankan di komputer sendiri](#menjalankan-di-komputer-sendiri)
- [Deploy ke Vercel](#deploy-ke-vercel)
- [Teknologi dan struktur](#teknologi-dan-struktur)
- [Pengujian](#pengujian)

---

## Fitur

| | Fitur | Keterangan |
|---|---|---|
| 🏠 | **Beranda "Perlu dikerjakan"** | Jumlah tugas terlambat, deadline hari ini, zona siaga (≤ 3 hari), dan daftar tugas paling mendesak |
| ➕ | **Tambah tugas dari mana saja** | Tombol **+ Tugas** selalu ada. Cukup isi mata kuliah, judul, deadline, dan jenis |
| 📊 | **Progres sekali ketuk** | Pilih 0, 25, 50, 75, atau 100 langsung di kartu tugas |
| 🗂️ | **Halaman Tugas dengan filter** | Saring per mata kuliah dan status: aktif, terlambat, hari ini, ≤ 3 hari, selesai |
| 📅 | **Kalender bulanan** | Titik merah untuk deadline, titik biru untuk tugas diberikan. Ketuk tanggal untuk melihat tugasnya |
| ⏳ | **Timeline milestone** | Tahap pengerjaan dibuat otomatis dari jenis tugas (Harian, Project, UTS, UAS) dan ikut tercentang sesuai progres |
| 📚 | **Mata kuliah** | Nama, dosen, hari, dan jam, beserta jumlah tugas aktif per mata kuliah |
| 🗓️ | **Minggu ke-X semester** | Dihitung dari tanggal mulai semester yang kamu isi |
| 🌗 | **Mode terang dan gelap** | Ikut setelan perangkat, atau pilih sendiri |
| 💾 | **Cadangan data** | Unduh file cadangan, lalu pulihkan di browser atau perangkat lain |
| 📱 | **Nyaman di HP dan laptop** | Menu bawah di HP, sidebar di laptop |

---

## Tampilan

<table>
  <tr>
    <td align="center"><img src=".github/screenshots/beranda-hp.png" alt="Beranda di HP" width="240"><br><sub>Beranda</sub></td>
    <td align="center"><img src=".github/screenshots/tambah-tugas-hp.png" alt="Dialog tambah tugas di HP" width="240"><br><sub>Tambah tugas</sub></td>
    <td align="center"><img src=".github/screenshots/beranda-gelap-hp.png" alt="Beranda mode gelap di HP" width="240"><br><sub>Mode gelap</sub></td>
  </tr>
  <tr>
    <td align="center"><img src=".github/screenshots/tugas-hp.png" alt="Halaman Tugas di HP" width="240"><br><sub>Tugas</sub></td>
    <td align="center"><img src=".github/screenshots/kalender-hp.png" alt="Kalender di HP" width="240"><br><sub>Kalender</sub></td>
    <td align="center"><img src=".github/screenshots/mata-kuliah-hp.png" alt="Halaman Mata kuliah di HP" width="240"><br><sub>Mata kuliah</sub></td>
  </tr>
</table>

<details>
<summary><b>Tampilan laptop</b> (klik untuk membuka)</summary>
<br>

**Tugas**
<img src=".github/screenshots/tugas-desktop.png" alt="Halaman Tugas di laptop" width="820">

**Kalender**
<img src=".github/screenshots/kalender-desktop.png" alt="Kalender di laptop" width="820">

**Timeline**
<img src=".github/screenshots/timeline-desktop.png" alt="Timeline milestone di laptop" width="820">

**Pengaturan**
<img src=".github/screenshots/pengaturan-desktop.png" alt="Pengaturan di laptop" width="820">

</details>

---

## Panduan pemakaian

### 1. Pertama kali membuka

1. Isi **Tanggal mulai semester**, yaitu hari pertama kuliah semester ini. Tanggal ini dipakai untuk label "Minggu ke-X".
2. Pilih **Pakai data contoh** untuk mencoba aplikasi dengan 6 mata kuliah dan 17 tugas, atau **Mulai kosong** untuk langsung mengisi datamu sendiri.

> Data contoh bisa dihapus kapan saja lewat **Pengaturan → Hapus semua data**.

### 2. Tambahkan mata kuliah

Buka menu **Mata kuliah** → **+ Mata kuliah**, lalu isi nama, dosen (opsional), hari, dan jam mulai. Setiap tugas harus milik satu mata kuliah, jadi langkah ini dilakukan sebelum mencatat tugas.

### 3. Catat tugas

Tekan **+ Tugas** (tombol biru di sidebar laptop, atau tombol bulat di kanan bawah HP), lalu isi:

| Isian | Keterangan |
|---|---|
| Mata kuliah | Terpilih otomatis kalau kamu sedang menyaring satu mata kuliah |
| Judul tugas | Misalnya "Makalah Struktur Bahasa" |
| Deadline | Dianggap pukul 23.59 di tanggal itu |
| Jenis | Tugas Harian, Project, UTS, atau UAS. Menentukan jumlah milestone |
| *Opsi lain* | Tanggal diberikan (default hari ini) dan catatan |

### 4. Pantau dan perbarui progres

- **Beranda** menampilkan tugas yang terlambat, deadline hari ini, dan yang tinggal ≤ 3 hari. Ketuk angka ringkasan untuk membuka daftar lengkapnya.
- Ketuk angka **0–100** di kartu tugas untuk menyimpan progres. Tugas yang mencapai **100** dianggap selesai dan keluar dari daftar aktif.
- Ubah atau hapus tugas lewat ikon ✏️ dan 🗑️ di halaman **Tugas**. Setiap penghapusan selalu dikonfirmasi dulu.

### 5. Arti warna status

| Lencana | Arti |
|---|---|
| 🔴 **Terlambat N hari** | Deadline sudah lewat dan tugas belum selesai |
| 🟠 **Hari ini, 23.59** | Deadline hari ini |
| 🟡 **Besok** / **N hari lagi** | Zona siaga: deadline 1–3 hari lagi |
| 🔵 **N hari lagi** | Masih lebih dari 3 hari |
| 🟢 **Selesai** | Progres 100 |

### 6. Cara kerja milestone

Setiap tugas dipecah menjadi tahap dengan tanggal cek, yang tersebar merata antara tanggal diberikan dan deadline:

| Jenis tugas | Jumlah milestone |
|---|---|
| Tugas Harian | 1 |
| Project | 2–4 |
| UTS / UAS | 3–5 |

Milestone tercentang otomatis sesuai progres. Misalnya Project dengan 4 milestone dan progres 50 berarti 2 milestone selesai.

### 7. Cadangkan datamu

Buka **Pengaturan → Data**:

- **Unduh cadangan** menyimpan semua data ke file `tasksync-campus-YYYY-MM-DD.json`.
- **Pulihkan dari cadangan** membaca file itu di browser atau perangkat mana pun. Aplikasi memeriksa isinya dulu dan meminta konfirmasi, karena semua data yang ada akan diganti.

> 💡 Unduh cadangan secara berkala. Kalau data browser dibersihkan, data di aplikasi ikut hilang.

---

## Data dan privasi

- Semua data disimpan di **localStorage browsermu**. Tidak ada server, akun, maupun database online.
- Tidak ada analitik, pelacak, atau script pihak ketiga. Font juga di-host sendiri.
- Data **tidak tersinkron** antara HP dan laptop. Untuk pindah perangkat, pakai file cadangan.
- Membersihkan data situs atau memakai mode privat akan menghapus atau tidak menyimpan data. Aplikasi menampilkan peringatan kalau penyimpanan gagal.

---

## Menjalankan di komputer sendiri

### Prasyarat

- [Node.js](https://nodejs.org/) **22.12** atau lebih baru
- npm (sudah termasuk di Node.js)

### Langkah

```bash
git clone https://github.com/AkhmadFabiyan/TaskSyncCampus.git
cd TaskSyncCampus
npm install
npm run dev
```

Buka http://localhost:3000.

### Perintah lain

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Server pengembangan di port 3000 |
| `npm run build` | Build situs statis ke folder `out/`, lengkap dengan CSP |
| `npm start` | Menyajikan hasil build di http://localhost:4000 |
| `npm run check` | Lint, cek tipe, dan test unit |
| `npm run e2e` | Test end-to-end (jalankan `npm run build` dulu) |

---

## Deploy ke Vercel

Aplikasi ini adalah situs statis (`output: "export"`), jadi bisa dipasang di hosting statis mana pun.

1. Masuk ke [vercel.com](https://vercel.com) dan pilih **Add New → Project**.
2. Import repo `TaskSyncCampus`.
3. Biarkan setelan bawaan. `vercel.json` sudah mengatur perintah build, folder `out`, dan header keamanan.
4. Tekan **Deploy**.

Untuk hosting statis lain (Netlify, GitHub Pages, cPanel), unggah isi folder `out/` setelah `npm run build`, lalu pasang header keamanan yang setara dengan `vercel.json`.

---

## Teknologi dan struktur

| Bagian | Pilihan |
|---|---|
| Framework | Next.js 16 (App Router, static export) |
| UI | React 19, Tailwind CSS 4, font Plus Jakarta Sans (self-host) |
| State dan penyimpanan | Zustand 5 dengan `persist` ke localStorage, divalidasi setiap kali dimuat |
| Bahasa | TypeScript |
| Test | Vitest (logika), Playwright (alur di HP dan laptop) |
| Keamanan | CSP berbasis hash per halaman, header keamanan di `vercel.json` |

```text
src/
├── app/                 # Halaman: Beranda, tugas, kalender, timeline, mata-kuliah, pengaturan
├── components/          # AppShell, TaskCard, TaskDialog, Dialog, Icon, ...
└── lib/
    ├── domain.ts        # Aturan bisnis: status deadline, minggu ke-X, milestone, validasi
    ├── data.ts          # Bentuk data, validasi cadangan, data contoh
    ├── store.ts         # Penyimpanan lokal (Zustand persist)
    └── domain.test.ts   # Test unit
e2e/                     # Test Playwright
scripts/                 # Langkah setelah build (CSP, file prefetch) dan server lokal
public/                  # Ikon dan gambar Open Graph
```

---

## Pengujian

```bash
npm run check   # lint + cek tipe + 28 test unit
npm run build
npm run e2e     # 16 test end-to-end di lebar 360 px dan 1280 px
```

Test end-to-end memakai Microsoft Edge yang terpasang (`channel: "msedge"`). Kalau Edge tidak ada, ubah `channel` di `playwright.config.ts` atau jalankan `npx playwright install chromium`.

---

<div align="center">
<sub>Dibuat oleh <b>Hura Hura Team</b></sub>
</div>
