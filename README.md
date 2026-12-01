# Private Diary App — Authentication & Authorization (Modul 10)

Aplikasi catatan harian pribadi (*Private Diary App*) berbasis mobile dan REST API yang menerapkan sistem autentikasi pengguna menggunakan **JWT (JSON Web Token)**, hashing password dengan **bcryptjs**, penyimpanan token aman pada perangkat native menggunakan **Expo SecureStore**, serta isolasi kepemilikan data antar-pengguna di **MySQL**.

- **Mata Kuliah:** Mobile Programming — Pertemuan 10
- **Program Studi:** Teknik Informatika, Fakultas Sains dan Teknologi
- **Institusi:** Universitas Muhammadiyah Sukabumi (UMMI)

---

## Teknologi yang Digunakan

- **Frontend Mobile:** React Native, Expo Router (`Stack.Protected`), Redux Toolkit, `expo-secure-store`, `@expo/vector-icons`
- **Backend REST API:** Node.js, Express.js v5, `mysql2`, `bcryptjs`, `jsonwebtoken` (`HS256`), `cors`, `dotenv`
- **Database:** MySQL (`utf8mb4`)
- **API Testing:** Postman Desktop

---

## Struktur Proyek

```text
React-app-10/
├── diary-api10/                 # Backend Express.js REST API
│   ├── src/
│   │   └── server.js            # Konfigurasi DB, Auth JWT, dan Protected CRUD Diaries
│   ├── .env                     # Konfigurasi PORT, MySQL, dan JWT_SECRET
│   ├── .gitignore
│   └── package.json
│
└── diary-app10/                 # Frontend React Native (Expo Router)
    ├── app/
    │   ├── _layout.tsx          # Redux Provider, restore sesi, & Stack.Protected
    │   ├── (auth)/
    │   │   ├── _layout.tsx
    │   │   ├── login.tsx        # Halaman Login
    │   │   └── register.tsx     # Halaman Registrasi Akun
    │   └── (private)/
    │       ├── _layout.tsx
    │       ├── index.tsx        # Halaman Home (Daftar Diary & Logout)
    │       ├── create.tsx       # Halaman Tambah Diary
    │       ├── detail/[id].tsx  # Halaman Detail & Hapus Diary
    │       └── edit/[id].tsx    # Halaman Edit Diary
    ├── src/
    │   ├── api.ts               # Helper fetch & penanganan ApiError
    │   ├── session.ts           # Penyimpanan token (SecureStore native / memori web)
    │   ├── authSlice.ts         # State management autentikasi
    │   ├── diarySlice.ts        # AsyncThunk CRUD diary & auto-logout saat 401
    │   ├── store.ts             # Konfigurasi Redux Store & typed hooks
    │   └── ui.tsx               # Komponen Password (toggle mata) & StyleSheet
    ├── .env                     # Konfigurasi EXPO_PUBLIC_API_URL
    └── package.json
