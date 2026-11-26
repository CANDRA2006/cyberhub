# CyberHUB — Mobile Cybersecurity Learning & Community Platform

[![Expo SDK](https://img.shields.io/badge/Expo-SDK%2058-blue.svg)](https://expo.dev/)
[![React Native](https://img.shields.io/badge/React%20Native-0.88.1-61DAFB.svg)](https://reactnative.dev/)
[![React](https://img.shields.io/badge/React-19.3.0-61DAFB.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-blue.svg)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Backend-Supabase-3ECF8E.svg)](https://supabase.com/)

---

## 📋 Identitas Mahasiswa

| Informasi | Keterangan |
| :--- | :--- |
| **Nama Mahasiswa** | Candra Sya'bana Putra Gunadi |
| **NIM** | 60324042 |
| **Mata Kuliah** | Pemrograman Berbasis Platform |
| **Kelas** | B |
| **Judul Proyek** | CyberHUB: Platform Edukasi Keamanan Siber, CTF Matchmaking, & Asisten Mentor AI |

---

## 🎯 Gambaran Umum Proyek

**CyberHUB** adalah aplikasi mobile cross-platform berbasis **Expo (React Native)** dan **Supabase** yang dirancang sebagai ekosistem komprehensif bagi antusias, praktisi, dan pelajar di bidang keamanan siber (*Cybersecurity*). 

Aplikasi ini menggabungkan materi belajar terstruktur (*learning paths*), ruang berbagi temuan dan catatan teknis (*community writeups*), pencocokan tim kompetisi *Capture The Flag* (*CTF matchmaking*), serta asisten cerdas (*AI mentor*) yang berfokus pada etika dan teknik pertahanan siber (*defensive security*).

---

## ✨ Fitur-Fitur Utama (Final Release)

### 1. 🛡️ Feed Komunitas & Writeup Teknis
- **Kategori Spesifik:** Filter postingan berdasarkan *WebSec*, *Forensics*, *Crypto*, *OSINT*, dan *NetworkSec*.
- **Rich Media & Markdown:** Dukungan pratinjau dan render Markdown responsif dengan blok sintaksis kode SpaceMono serta lampiran gambar dan video hingga 50 MB.
- **Sistem Interaksi Sosial (Baru):**
  - **Like & Counter:** Pengguna dapat memberikan apresiasi (*Like/Upvote*) dengan animasi haptik dan counter yang tersinkronisasi ke server.
  - **Bookmark / Tersimpan:** Fitur menyimpan artikel ke koleksi pribadi untuk dibaca kembali secara offline maupun online.
  - **Filter Tersimpan:** Tab filter cepat pada beranda untuk menampilkan daftar artikel favorit.
  - **Share & Copy Link:** Berbagi tautan writeup secara native atau salin langsung ke clipboard.
  - **Manajemen Postingan:** Pemilik postingan dapat menghapus konten miliknya secara aman melalui dialog konfirmasi.

### 2. 🗺️ Jalur Belajar Terstruktur (Roadmaps)
- **4 Fokus Keilmuan:** Web Security, Forensik Digital, Kriptografi, dan Keamanan Jaringan.
- **Modul Terakreditasi:** Dilengkapi tujuan belajar, skenario uji lab aman, referensi standar teknis (OWASP, NIST, ISO), dan studi kasus CVE nyata.
- **Kuis & Latihan Interaktif:** Evaluasi pemahaman langsung dengan sistem kuis interaktif dan penandaan tugas praktik.
- **Arsitektur Offline-First:** Progres belajar disimpan secara lokal di `AsyncStorage` dan otomatis disinkronkan ke Supabase saat jaringan terhubung.

### 3. 🚩 CTF Matchmaking (Perekrutan Tim)
- **Pencarian Tim:** Temukan rekan tim berdasarkan nama tim, target turnamen, dan spesialisasi peran (*Web, Pwn, Reverse, Forensics, Crypto*).
- **Publikasi Rekrutmen:** Buka rekrutmen tim dengan deskripsi visi dan lampiran media.
- **Auto-Protocol Contact Link:** Validasi dan normalisasi otomatis tautan komunikasi (WhatsApp, Telegram, Discord).
- **Manajemen Tim:** Ketua tim (*leader*) memiliki hak untuk menutup dan menghapus rekrutmen tim mereka sendiri.

### 4. 🤖 CyberBot — Asisten Mentor AI
- **Integrasi LLM:** Ditenagai model Google Gemini melalui Supabase Edge Functions.
- **Defensive Guidance:** Dirancang khusus untuk mengajarkan teknik remediasi, analisis kode aman, dan prinsip etika pengujian sistem.
- **Riwayat Percakapan:** Simpan dan lanjutkan sesi tanya jawab sebelumnya langsung dari cloud database.

### 5. 🔐 Autentikasi & Profil Pengguna
- **Opsi Masuk Luas:** Dukungan pendaftaran dengan verifikasi OTP 6 digit, Login kata sandi terenkripsi, Google OAuth SSO, dan Mode Tamu (*Guest Mode*).
- **Keamanan Kredensial:** Proteksi sesi dengan *PKCE flow* dan adapter penyimpanan aman terfragmentasi (*LargeSecureStoreAdapter*).
- **Statistik Profil Real-Time:** Menghitung otomatis jumlah writeup yang dibuat, total apresiasi (*Likes*), dan persentase penyelesaian modul belajar.

### 6. 🌐 Multibahasa & Tema Dinamis
- **Dukungan 3 Bahasa:** Bahasa Indonesia (`ID`), Bahasa Inggris (`EN`), dan Bahasa Mandarin (`ZH`) yang terintegrasi di seluruh antarmuka.
- **Tema Gelap & Terang:** Palet warna *high-contrast cyber aesthetic* yang nyaman untuk mata saat mode gelap maupun terang.
- **Resiliensi Jaringan:** State penanganan error berstandar industri dengan maskot animasi `CyberMascot` dan halaman 404 ramah pengguna.

---

## 🏗️ Arsitektur & Teknologi

```
CyberHUB Mobile App
├── Frontend Layer (Expo SDK 58 / React Native 0.88.1 / React 19)
│   ├── Navigation: Expo Router (File-based Routing)
│   ├── UI Engine: React Native Reanimated & Safe Area Context
│   ├── Icons & Media: Vector Icons (Feather, Ionicons) & Expo Image Picker
│   └── Localization: i18next & react-i18next (ID, EN, ZH)
│
├── Client Data Layer
│   ├── Secure Store: expo-secure-store (PKCE Auth Tokens)
│   ├── Cache & Offline Queue: @react-native-async-storage/async-storage
│   └── Local State: Context API (Auth, Theme, LearningProgress)
│
└── Backend & Cloud Services (Supabase)
    ├── Auth Service: Email OTP, Password, Google OAuth
    ├── Database: PostgreSQL with Row-Level Security (RLS)
    ├── Storage: Bucket 'community-media' (Max 50 MB)
    └── Serverless: Edge Function (Deno + Google Gemini AI)
```

---

## 📁 Struktur Direktori

```plaintext
cyberhub/
├── app/                              # Rute dan navigasi (Expo Router)
│   ├── (auth)/                       # Alur autentikasi (Login, Register)
│   ├── (tabs)/                       # Layar tab utama (Home, Roadmap, Chatbot, Profile)
│   ├── auth/                         # Callback OAuth & Reset Password
│   ├── ctf/                          # Layar CTF Matchmaking & Pendaftaran Tim
│   ├── learning/[focus]/[module].tsx # Detail materi belajar & kuis interaktif
│   ├── settings/                     # Pengaturan tema dan bahasa
│   ├── writeup/                      # Detail & formulir penulisan writeup
│   ├── +html.tsx                     # Server root HTML untuk Web
│   ├── +not-found.tsx                # Halaman 404 Cyber-themed
│   └── _layout.tsx                   # Root navigation layout & providers
├── assets/                           # Aset font SpaceMono dan ikon aplikasi
├── components/                       # Komponen UI modular (Mascot, Media, MicroPressable, dll)
├── constants/                        # Token warna, modul belajar, dan kamus terjemahan
├── context/                          # State global (AuthContext, ThemeContext, LearningProgressContext)
├── lib/                              # Utilitas pembantu (supabase, likes, bookmarks, dateUtils)
├── supabase/                         # Skema database, migrasi SQL, & Edge Function
│   ├── functions/chatbot/            # Handler AI Chatbot (Gemini)
│   └── migrations/                   # Skrip migrasi DDL & kebijakan RLS
├── app.json                          # Konfigurasi aplikasi Expo & CNG plugins
├── package.json                      # Dependensi proyek
└── tsconfig.json                     # Konfigurasi TypeScript
```

---

## 🚀 Panduan Menjalankan Aplikasi

### 1. Prasyarat Sistem
- **Node.js** v20.x atau lebih baru.
- **npm** atau **bun**.
- Perangkat fisik dengan aplikasi **Expo Go**, atau Emulator Android / iOS Simulator.

### 2. Instalasi Dependensi
```bash
cd cyberhub
npm install
```

### 3. Konfigurasi Variabel Lingkungan (`.env`)
Buat file `.env` di dalam folder `cyberhub/` (mengacu pada `.env.example`):
```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-supabase-publishable-or-anon-key
EXPO_PUBLIC_AUTH_REDIRECT_URL=cyberhub://auth/callback
EXPO_PUBLIC_WEB_APP_URL=https://cyberhub.expo.app
```

### 4. Menjalankan Server Development
```bash
# Menjalankan Expo development server
npx expo start

# Pilihan target:
# Tekan 'a' untuk Android Emulator
# Tekan 'i' untuk iOS Simulator
# Tekan 'w' untuk Web Browser
```

---

## 🧪 Validasi Kualitas Kode & Pengujian

Aplikasi telah diaudit dan diuji secara komprehensif melalui *white-box testing* dan *black-box testing*:

1. **Pemeriksaan Tipe TypeScript:**
   ```bash
   npx tsc --noEmit
   # Hasil: 0 Error (Typecheck lolos sempurna)
   ```
2. **Pemeriksaan Linter ESLint:**
   ```bash
   npx eslint .
   # Hasil: 0 Error (Semua aturan hook dan standar kode terpenuhi)
   ```
3. **Pembersihan Kode Mati:**
   - Semua modul boilerplate bawaan template yang tidak terpakai telah dibersihkan.
   - Penanganan bug cascading render React 19 pada `LearningProgressContext` telah terselesaikan.
   - Peningkatan penanganan error pada input URL, format tanggal internasional, dan kontras tema.

---

## 📜 Lisensi

Proyek ini dilisensikan di bawah [MIT License](file:///D:/CyberHUB/cyberhub/LICENSE). Dibuat untuk tujuan edukasi dan pemenuhan tugas akademik mata kuliah Pemrograman Berbasis Platform.
