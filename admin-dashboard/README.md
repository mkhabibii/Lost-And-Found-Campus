# Lost & Found Campus - Admin Dashboard

Admin dashboard untuk mengelola sistem Lost & Found Campus menggunakan Vite + React.

## 🚀 Tech Stack

- **Vite** - Build tool
- **React 18** - UI framework
- **Material-UI (MUI)** - Component library
- **React Query** - Data fetching & caching
- **Zustand** - State management
- **Recharts** - Charts & visualization
- **React Router** - Routing
- **Axios** - HTTP client
- **date-fns** - Date formatting

## 📦 Installation

```bash
cd admin-dashboard
npm install
```

## 🏃 Running the App

### Development Mode
```bash
npm run dev
```

Admin dashboard akan berjalan di `http://localhost:5173`

### Build for Production
```bash
npm run build
npm run preview
```

## 🔑 Login Credentials

Untuk login sebagai admin, gunakan akun dengan role `admin` dari database.

**Contoh:**
- Email: admin@example.com
- Password: (password yang sudah di-hash di database)

**Note**: Pastikan backend API sudah running di `http://localhost:3000`

## 📋 Features

### 1. Dashboard
- **Statistics Cards**: Total users, posts, reports, claims
- **Charts**: 
  - Posts by category (Pie chart)
  - Reports status (Bar chart)
  - Reports by category (Bar chart)
- **Quick Stats**: Lost items, found items, completed, banned users

### 2. User Management
- **Table View**: List semua users dengan pagination
- **Search**: Cari user berdasarkan name atau email
- **Filters**: Filter by role (user/admin) dan status (active/banned/suspended)
- **Actions**:
  - Ban user (dengan alasan)
  - Unban user
  - Delete user

### 3. Report Management
- **Table View**: List semua reports dengan pagination
- **Filters**: Filter by status dan category
- **View Details**: Lihat detail lengkap report termasuk item yang dilaporkan
- **Actions**:
  - Resolve report (dengan option delete post)
  - Reject report
  - Add admin note

### 4. Post Management
- **Table View**: List semua posts dengan pagination
- **Search**: Cari post berdasarkan title atau location
- **Filters**: Filter by status dan category
- **View Details**: Lihat detail lengkap post termasuk gambar
- **Delete Post**: Hapus post dengan alasan
- **Report Count**: Lihat jumlah laporan per post

## 🗂️ Project Structure

```
admin-dashboard/
├── src/
│   ├── components/
│   │   ├── DashboardLayout.jsx    # Main layout dengan sidebar
│   │   └── ProtectedRoute.jsx     # Route protection
│   ├── pages/
│   │   ├── LoginPage.jsx          # Login page
│   │   ├── DashboardPage.jsx      # Dashboard dengan charts
│   │   ├── UsersPage.jsx          # User management
│   │   ├── ReportsPage.jsx        # Report management
│   │   └── PostsPage.jsx          # Post management
│   ├── services/
│   │   ├── api.js                 # Axios config
│   │   └── apiServices.js         # API calls
│   ├── store/
│   │   └── authStore.js           # Zustand auth store
│   ├── App.jsx                    # Main app dengan routing
│   └── main.jsx                   # Entry point
├── package.json
└── vite.config.js
```

## 🔌 API Endpoints

Dashboard menggunakan API endpoints berikut:

### Authentication
- `POST /api/auth/login` - Login admin

### Dashboard
- `GET /api/admin/dashboard` - Get statistics

### Users
- `GET /api/admin/users` - Get all users
- `GET /api/admin/users/:id` - Get user detail
- `PATCH /api/admin/users/:id` - Update user (ban/unban)
- `DELETE /api/admin/users/:id` - Delete user

### Reports
- `GET /api/reports` - Get all reports
- `GET /api/reports/:id` - Get report detail
- `PATCH /api/reports/:id/status` - Update report status
- `DELETE /api/reports/:id` - Delete report

### Posts
- `GET /api/admin/posts` - Get all posts
- `DELETE /api/admin/posts/:id` - Delete post

## 🎨 Customization

### Theme
Edit theme di `src/App.jsx`:
```javascript
const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2', // Ubah warna primary
    },
    secondary: {
      main: '#dc004e', // Ubah warna secondary
    },
  },
});
```

### API Base URL
Edit di `src/services/api.js`:
```javascript
const API_BASE_URL = 'http://localhost:3000/api';
```

## 🐛 Troubleshooting

### CORS Error
Pastikan backend sudah enable CORS untuk `http://localhost:5173`

### 401 Unauthorized
- Pastikan token valid
- Pastikan user memiliki role `admin`
- Clear localStorage dan login ulang

### Data tidak muncul
- Pastikan backend API running
- Check console untuk error
- Verify API endpoints di Network tab

## 📝 Notes

- Admin dashboard hanya bisa diakses oleh user dengan role `admin`
- Semua actions (ban, delete, etc.) akan langsung update database
- Charts akan auto-update saat data berubah
- Pagination default: 20 items per page

## 🚀 Deployment

### Build
```bash
npm run build
```

Output ada di folder `dist/`

### Deploy Options
- **Vercel**: `vercel --prod`
- **Netlify**: Drag & drop folder `dist/`
- **GitHub Pages**: Push folder `dist/` ke branch `gh-pages`

## 📄 License

© 2026 Lost & Found Campus. All rights reserved.
