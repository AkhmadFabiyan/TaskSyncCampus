# 🎓 TaskSync Campus

**Academic Operating System** - Aplikasi manajemen tugas akademik berbasis web untuk mahasiswa.

---

## 🚀 Deskripsi

TaskSync Campus membantu mahasiswa mengelola jadwal kuliah, tugas, dan deadline dari satu tempat. Semua data tersimpan di browser - tanpa perlu backend atau koneksi internet.

---

## ✨ Fitur Utama

| Fitur | Deskripsi |
|---|---|
| 📚 Mata Kuliah | Tambah, kelola, dan hapus mata kuliah beserta jadwalnya |
| 📝 Manajemen Tugas | Buat tugas per mata kuliah dengan deadline dan kategori |
| 📅 Kalender Interaktif | Lihat deadline dan tanggal mulai tugas dalam kalender bulanan |
| ⏳ Timeline Akademik | Pantau milestone tugas secara kronologis |
| 📊 Dashboard Statistik | Tugas hari ini, overdue, zona siaga (≤3 hari), dan mata kuliah aktif |
| 🔄 Progres Tracking | Update progres tugas (0–100%) langsung dari daftar tugas |
| 📱 Responsive | Mendukung desktop dan mobile |
| 💾 Offline Ready | Data tersimpan di LocalStorage, tidak butuh internet |

---

## 🛠️ Teknologi

- **React 19** - UI library
- **Vite 8** - Build tool & dev server
- **Zustand 5** - State management dengan persistensi LocalStorage
- **CSS Modular** - Design system custom (base, components, layout, desktop, mobile)

---

## ⚙️ Cara Menjalankan

### Prasyarat

- [Node.js](https://nodejs.org/) versi **16** atau lebih baru
- npm (sudah termasuk dengan Node.js)

### Langkah

```bash
# 1. Clone repository
git clone https://github.com/AkhmadFabiyan/TaskSyncCampus.git

# 2. Masuk ke folder project
cd tasksync-campus

# 3. Install dependencies
npm install

# 4. Jalankan development server
npm run dev
```

Buka browser di alamat yang tampil di terminal (biasanya `http://localhost:5173`).

### Build Produksi

```bash
npm run build
npm run preview
```

---

## 📌 Catatan Penggunaan

- **Data tersimpan di browser** - jika menghapus data browser, data tugas akan hilang
- Saat pertama kali dibuka, aplikasi akan meminta **tanggal mulai semester** untuk kalkulasi "Minggu ke-X"
- Progres tugas diatur melalui dropdown di setiap kartu tugas, timeline otomatis menyesuaikan
- Aplikasi menyertakan data contoh (seed) saat pertama kali dijalankan

---

## 🌐 Browser yang Didukung

- Google Chrome (disarankan)
- Microsoft Edge
- Mozilla Firefox

---

## 👨‍💻 Dibuat Oleh

**Hura Hura Team**
