# Lost & Found Campus

Aplikasi Lost & Found untuk lingkungan kampus — membantu mahasiswa menemukan barang yang hilang dan melaporkan barang temuan.

## Tech Stack

| Layer | Teknologi |
|-------|-----------|
| Mobile | Flutter (Dart) |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas (Mongoose) |
| Admin Dashboard | React.js (Vite) |

## Struktur Project

```
lost_found/
├── frontend/        # Flutter mobile app
├── backend/         # Node.js REST API
├── admin-dashboard/ # React admin panel
└── Dokumentasi.md   # Dokumentasi lengkap
```

## Setup & Instalasi

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env    # Isi dengan konfigurasi yang sesuai
node app.js
```

### 2. Frontend (Flutter)
```bash
cd frontend
flutter pub get
flutter run -d chrome   # Web
flutter run              # Mobile
```

### 3. Admin Dashboard
```bash
cd admin-dashboard
npm install
npm run dev
```

## Environment Variables

Buat file `.env` di folder `backend/` berdasarkan `.env.example`:

| Variable | Keterangan |
|----------|------------|
| `PORT` | Port server (default: 3000) |
| `MONGO_URI` | Connection string MongoDB Atlas |
| `JWT_SECRET` | Secret key untuk JWT authentication |

## Fitur Utama

- 📢 Posting barang hilang/ditemukan dengan foto
- 🔍 Pencarian dan filter berdasarkan kategori
- 🤝 Sistem klaim kepemilikan barang
- 🔔 Notifikasi real-time
- 📊 Admin dashboard untuk moderasi
- 🚨 Sistem pelaporan postingan
- 💬 Integrasi WhatsApp untuk komunikasi

## License

MIT
