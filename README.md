# CyberHUB — Mobile Cybersecurity Learning & Community Platform

<p align="center">
  <img src="assets/brand/logo.svg" alt="CyberHUB Logo" width="300" />
</p>

<p align="center">
  <b>Ekosistem Mobile Edukasi Keamanan Siber, CTF Matchmaking, & Asisten Mentor AI</b>
</p>

<p align="center">
  <a href="https://expo.dev/"><img src="https://img.shields.io/badge/Expo-SDK%2058-000020.svg?style=flat&logo=expo" alt="Expo SDK" /></a>
  <a href="https://reactnative.dev/"><img src="https://img.shields.io/badge/React%20Native-0.88.1-20232A.svg?style=flat&logo=react" alt="React Native" /></a>
  <a href="https://react.dev/"><img src="https://img.shields.io/badge/React-19.3.0-61DAFB.svg?style=flat&logo=react&logoColor=black" alt="React" /></a>
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-6.0-3178C6.svg?style=flat&logo=typescript&logoColor=white" alt="TypeScript" /></a>
  <a href="https://supabase.com/"><img src="https://img.shields.io/badge/Backend-Supabase-3ECF8E.svg?style=flat&logo=supabase&logoColor=white" alt="Supabase" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-yellow.svg?style=flat" alt="License: MIT" /></a>
</p>

<p align="center">
  <a href="README_EN.md"><b>English Documentation (README_EN.md)</b></a> | <b>Bahasa Indonesia</b>
</p>

---

## Identitas Mahasiswa <a id="identitas-mahasiswa"></a>

| Informasi | Keterangan |
| :--- | :--- |
| **Nama Mahasiswa** | Candra Sya'bana Putra Gunadi |
| **NIM** | 60324042 |
| **Mata Kuliah** | Pemrograman Berbasis Platform |
| **Kelas** | B |
| **Judul Proyek** | CyberHUB: Platform Edukasi Keamanan Siber, CTF Matchmaking, & Asisten Mentor AI |
| **Framework & Engine** | Expo SDK 58 (React Native 0.88.1, React 19) & Supabase |

---

## Daftar Isi <a id="daftar-isi"></a>

- [Gambaran Umum Proyek](#gambaran-umum-proyek)
  - [Pratinjau Aplikasi](#pratinjau-aplikasi)
- [Fitur-Fitur Utama](#fitur-fitur-utama)
  - [1. Feed Komunitas & Writeup Teknis](#1-feed-komunitas--writeup-teknis)
  - [2. Jalur Belajar Terstruktur (Roadmaps)](#2-jalur-belajar-terstruktur-roadmaps)
  - [3. CTF Matchmaking (Perekrutan Tim)](#3-ctf-matchmaking-perekrutan-tim)
  - [4. CyberBot — Asisten Mentor AI](#4-cyberbot--asisten-mentor-ai)
  - [5. Autentikasi & Keamanan Sesi](#5-autentikasi--keamanan-sesi)
  - [6. Profil Pengguna & Statistik Real-Time](#6-profil-pengguna--statistik-real-time)
  - [7. Multibahasa & Tema Adaptif](#7-multibahasa--tema-adaptif)
- [Arsitektur & Teknologi](#arsitektur--teknologi)
- [Skema Database & Kebijakan Keamanan (RLS)](#skema-database--kebijakan-keamanan-rls)
- [Struktur Direktori](#struktur-direktori)
- [Panduan Instalasi & Menjalankan Aplikasi](#panduan-instalasi--menjalankan-aplikasi)
  - [1. Prasyarat Sistem](#1-prasyarat-sistem)
  - [2. Kloning Repositori & Instalasi Dependensi](#2-kloning-repositori--instalasi-dependensi)
  - [3. Konfigurasi Variabel Lingkungan (.env)](#3-konfigurasi-variabel-lingkungan-env)
  - [4. Konfigurasi Database Supabase & Storage](#4-konfigurasi-database-supabase--storage)
  - [5. Menjalankan Server Development](#5-menjalankan-server-development)
- [Validasi Kualitas Kode & Pengujian](#validasi-kualitas-kode--pengujian)
- [Praktik Keamanan & Privasi Data](#praktik-keamanan--privasi-data)
- [Kontribusi](#kontribusi)
- [Lisensi](#lisensi)

---

## Gambaran Umum Proyek <a id="gambaran-umum-proyek"></a>

**CyberHUB** adalah aplikasi mobile cross-platform yang dirancang secara khusus untuk memfasilitasi kebutuhan para pembelajar, akademisi, dan praktisi di ranah keamanan siber (Cybersecurity).

Dalam dunia keamanan informasi modern, tantangan terbesar bagi pemula maupun praktisi adalah kurikulum pembelajaran yang terfragmentasi, sulitnya menemukan rekan satu tim untuk kompetisi Capture The Flag (CTF), serta terbatasnya sarana konsultasi teknis yang aman dan beretika. CyberHUB menjawab tantangan ini dengan menyatukan empat pilar utama ke dalam satu antarmuka mobile yang modern, responsif, dan intuitif:

1. **Edukasi Terstruktur (Learning Roadmaps):** Modul komprehensif dari level pemula hingga mahir dengan kuis interaktif dan panduan lab hands-on.
2. **Kolaborasi Komunitas (Community Writeups):** Tempat berbagi dokumentasi temuan keamanan, tutorial eksploitasi terotorisasi, dan analisis kerentanan (CVE).
3. **Pencarian Tim CTF (Matchmaking):** Membantu pembentukan tim kompetisi siber dengan kualifikasi peran yang jelas dan kontak langsung.
4. **Asisten AI Terpandu (CyberBot):** Chatbot mentor bertenaga LLM Google Gemini yang dilatih untuk memberikan bimbingan pertahanan (defensive cybersecurity).

### Pratinjau Aplikasi <a id="pratinjau-aplikasi"></a>

<p align="center">
  <img src="preview/Beranda.jpeg" alt="Beranda" width="200" />
  <img src="preview/Modul.jpeg" alt="Modul Belajar" width="200" />
  <img src="preview/Modul_2.jpeg" alt="Detail Modul" width="200" />
</p>
<p align="center">
  <img src="preview/CTF.jpeg" alt="CTF Matchmaking" width="200" />
  <img src="preview/Chatbot.jpeg" alt="CyberBot AI" width="200" />
  <img src="preview/Upload.jpeg" alt="Unggah Writeup" width="200" />
</p>
<p align="center">
  <img src="preview/Profil.jpeg" alt="Profil Pengguna" width="200" />
  <img src="preview/Settings.jpeg" alt="Pengaturan" width="200" />
  <img src="preview/Settings_2.jpeg" alt="Pengaturan Lanjutan" width="200" />
</p>

---

## Fitur-Fitur Utama <a id="fitur-fitur-utama"></a>

### 1. Feed Komunitas & Writeup Teknis <a id="1-feed-komunitas--writeup-teknis"></a>
- **5 Kategori Spesifik:** Filter postingan secara instan berdasarkan topik keahlian:
  - `WebSec`: Keamanan aplikasi web (SQLi, XSS, CSRF, SSRF, IDOR).
  - `Forensics`: Analisis memori, pcap lalu lintas jaringan, metadata, dan disk forensic.
  - `Crypto`: Kriptografi klasik, modern cipher, RSA attack, dan hashing.
  - `OSINT`: Investigasi intelijen sumber terbuka, passive footprinting, dan rekonsiliasi data.
  - `NetworkSec`: Keamanan jaringan nirkabel, pemindaian port, firewall, dan tunneling.
- **Render Markdown Berkualitas Tinggi:** Mendukung pemformatan kode dengan font monospasial (SpaceMono), sintaks penulisan blok, tautan aktif, gambar inline, dan tabel.
- **Dukungan Media Hingga 50 MB:** Lampiran foto dan video tutorial langsung terunggah ke Supabase Storage dengan kompresi optimal.
- **Sistem Interaksi Sosial Terpadu:**
  - **Like / Upvote:** Berikan apresiasi pada postingan bermanfaat dengan umpan balik getaran (haptic feedback) dan sinkronisasi jumlah suka real-time.
  - **Bookmark / Simpan Artikel:** Simpan artikel writeup pilihan ke dalam koleksi tersimpan lokal maupun awan.
  - **Filter Tab "Tersimpan":** Akses instan ke kumpulan writeup yang telah dibookmark langsung dari bilah filter utama.
  - **Berbagi (Share) & Salin Tautan:** Bagikan tautan artikel melalui menu share native sistem operasi atau salin link ke clipboard dalam sekali ketuk.
  - **Manajemen Konten Aman:** Pemilik postingan memiliki otoritas penuh untuk menghapus artikel buatannya dengan konfirmasi pencegahan salah hapus.

### 2. Jalur Belajar Terstruktur (Roadmaps) <a id="2-jalur-belajar-terstruktur-roadmaps"></a>
- **4 Jalur Spesialisasi Keilmuan:**
  - Web Application Security Fundamentals & Advanced Exploits
  - Digital Forensics & Incident Response (DFIR)
  - Applied Cryptography & Cryptanalysis
  - Network Defense & Penetration Testing
- **Kurikulum Komprehensif Berbasis Industri:**
  - **Learning Objectives:** Sasaran kompetensi yang jelas pada setiap modul.
  - **Hands-on Lab Scenarios:** Langkah demi langkah persiapan lab aman (Docker / VM terisolasi).
  - **Standar Referensi:** Mengacu pada pedoman internasional seperti OWASP Top 10, NIST SP 800-Series, dan ISO/IEC 27001.
  - **CVE Case Studies:** Bedah studi kasus kerentanan legendaris dunia nyata (mis. Log4Shell CVE-2021-44228, Heartbleed, EternalBlue MS17-010).
- **Kuis Evaluasi Interaktif:** Soal evaluasi pemahaman di akhir modul dengan penilaian otomatis dan pembahasan jawaban teknis.
- **Daftar Tugas Praktik (Task Checklist):** Penandaan progres tugas lab interaktif.
- **Arsitektur Offline-First:** Seluruh progres belajar tersimpan di `AsyncStorage` lokal dan secara mulus disinkronkan ke tabel `user_roadmap_progress` saat perangkat terhubung ke internet.

### 3. CTF Matchmaking (Perekrutan Tim) <a id="3-ctf-matchmaking-perekrutan-tim"></a>
- **Pencarian Tim Cerdas:** Filter tim kompetisi berdasarkan nama turnamen (mis. Gemastik, CTFTime, Cyber Jawara), visi tim, dan kekosongan peran.
- **Kategori Peran Sesuai Standar CTF:**
  - Web Exploitation
  - Binary Exploitation (Pwn)
  - Reverse Engineering (Rev)
  - Digital Forensics
  - Cryptography
  - Miscellaneous / OSINT
- **Auto-Protocol Contact Links:** Normalisasi otomatis input tautan kontak pengguna:
  - Nomor ponsel / WhatsApp langsung diformat menjadi tautan `https://wa.me/...`
  - Username Telegram otomatis diformat menjadi tautan `https://t.me/...`
  - Tautan undangan Discord (`discord.gg/...`) divalidasi secara ketat.
- **Otoritas Manajemen Tim:** Kapten tim (leader) memiliki hak eksklusif untuk memperbarui detail rekrutmen atau menghapusnya jika kuota telah terpenuhi.

### 4. CyberBot — Asisten Mentor AI <a id="4-cyberbot--asisten-mentor-ai"></a>
- **Didukung Google Gemini AI:** Berjalan melalui komputasi tanpa server (Serverless Deno Runtime) pada Supabase Edge Functions.
- **Etika & Panduan Pertahanan (Defensive Cybersecurity):**
  - Mengedukasi cara menganalisis kerentanan, menulis kode remediasi (patching), dan mengamankan konfigurasi sistem.
  - Menerapkan batasan etika (safety guardrails): Menolak memberikan skrip serangan perusakan ilegal dan mengarahkan pengguna pada lingkungan lab resmi.
- **Penyimpanan Sesi Percakapan Awam:** Riwayat obrolan disimpan secara terstruktur di database PostgreSQL (`chat_conversations` & `chat_messages`), memungkinkan pengguna melanjutkan sesi tanya jawab kapan saja.

### 5. Autentikasi & Keamanan Sesi <a id="5-autentikasi--keamanan-sesi"></a>
- **Multi-Metode Autentikasi:**
  - Masuk & Daftar akun dengan Email dan Password terenkripsi.
  - Verifikasi Email menggunakan kode OTP 6-digit.
  - Single Sign-On (SSO) Google OAuth melalui protokol PKCE.
  - Mode Tamu (Guest Mode) untuk eksplorasi langsung tanpa registrasi awal.
- **Penyimpanan Token Aman Terfragmentasi (`LargeSecureStoreAdapter`):**
  - Mengatasi limit penyimpanan per-item `expo-secure-store` pada Android/iOS dengan memecah payload token menjadi potongan 1800-byte yang terenkripsi di keychain / Keystore perangkat.
  - Fallback aman untuk platform Web menggunakan `AsyncStorage`.
- **Provisioning Profil Otomatis:** Trigger database PostgreSQL `on_auth_user_created` otomatis menginisialisasi profil baru pada tabel `profiles` saat akun berhasil dibuat.

### 6. Profil Pengguna & Statistik Real-Time <a id="6-profil-pengguna--statistik-real-time"></a>
- **Metrik Analitik Pengguna:**
  - Jumlah total writeup teknis yang dipublikasikan.
  - Akumulasi tanda suka (likes received) dari seluruh pembaca.
  - Persentase penyelesaian modul jalur belajar (roadmap completion rate).
- **Pengaturan Akun & Personalisasi:**
  - Pemilihan spesialisasi utama (Primary Specialization).
  - Pengaturan tautan profil dan identitas keamanan.

### 7. Multibahasa & Tema Adaptif <a id="7-multibahasa--tema-adaptif"></a>
- **Dukungan 3 Bahasa Internasional:**
  - Bahasa Indonesia (`id`)
  - English (`en`)
  - Chinese / Mandarin (`zh`)
  - Seluruh label, modul belajar, deskripsi menu, dan notifikasi berpindah seketika tanpa perlu memuat ulang aplikasi.
- **Tema Cyberpunk Gelap & Terang:**
  - Dark Cyber Aesthetic: Latar hitam pekat `#0B0F17` dengan aksen neon cyan `#00F0FF` dan emerald `#00FF9D`.
  - Light Clean Mode: Tema terang dengan rasio kontras tinggi yang memenuhi standar aksesibilitas WCAG.
- **Maskot & Penanganan Kesalahan Ramah:**
  - Komponen `CyberMascot` animasi untuk menampilkan status kosong (empty state), proses memuat (loading), dan layar rute tak ditemukan (404 Not Found).

---

## Arsitektur & Teknologi <a id="arsitektur--teknologi"></a>

CyberHUB dibangun dengan arsitektur modern berstandar industri yang memisahkan presentasi antarmuka klien, manajemen data offline, dan layanan komputasi awan backend:

```
+-------------------------------------------------------------------------+
|                       CyberHUB Client (Mobile App)                      |
+-------------------------------------------------------------------------+
|  Frontend Framework : Expo SDK 58 (React Native 0.88.1, React 19)       |
|  Routing & Layout   : Expo Router v58 (File-based Routing & Deep Links) |
|  UI & Animations    : React Native Reanimated & Safe Area Context       |
|  Typography & Icons : SpaceMono Font & Vector Icons (Feather/Ionicons)  |
|  Internationalization: i18next & react-i18next (ID, EN, ZH)            |
+------------------------------------+------------------------------------+
                                     |
          +--------------------------+--------------------------+
          |                                                     |
          v                                                     v
+-----------------------------------+ +-----------------------------------+
|        Client Data Layer          | |       Networking & Realtime       |
+-----------------------------------+ +-----------------------------------+
| - LargeSecureStoreAdapter (PKCE)  | | - Supabase JS Client v2           |
| - Local Storage: AsyncStorage     | | - Web Polyfills & Safe URL Parser |
| - State: Auth, Theme, Progress    | | - Expo Image Picker & Linking     |
+-----------------------------------+ +-----------------------------------+
                                     |
                                     v HTTPS / WSS
+-------------------------------------------------------------------------+
|                     Backend & Cloud Services (Supabase)                 |
+-------------------------------------------------------------------------+
|  Authentication : Supabase Auth (Email OTP, Password, Google OAuth)     |
|  PostgreSQL DB  : Managed DB with Row-Level Security (RLS)              |
|  Object Storage : Bucket 'community-media' (Max 50 MB, Photos/Videos)   |
|  Serverless Edge: Deno Function ('chatbot') + Google Gemini AI          |
+-------------------------------------------------------------------------+
```

---

## Skema Database & Kebijakan Keamanan (RLS) <a id="skema-database--kebijakan-keamanan-rls"></a>

Database CyberHUB berjalan di atas PostgreSQL yang diamankan secara ketat menggunakan Row-Level Security (RLS). Setiap operasi baca dan tulis dibatasi berdasarkan konteks autentikasi pengguna:

| Nama Tabel / Objek | Deskripsi | Kebijakan Keamanan (RLS) |
| :--- | :--- | :--- |
| **`public.profiles`** | Informasi identitas pengguna, username, avatar, dan spesialisasi keilmuan. | - `SELECT`: Publik (untuk memuat profil penulis).<br>- `INSERT/UPDATE`: Hanya pemilik akun (`auth.uid() = id`). |
| **`public.posts`** | Writeup komunitas, kategori topik, konten markdown, tag, dan media lampiran. | - `SELECT`: Publik.<br>- `INSERT/UPDATE/DELETE`: Hanya penulis postingan (`auth.uid() = user_id`). |
| **`public.ctf_teams`** | Informasi tim CTF, kualifikasi peran, target kompetisi, dan tautan kontak. | - `SELECT`: Publik.<br>- `INSERT`: Pengguna terautentikasi.<br>- `UPDATE/DELETE`: Hanya ketua tim (`auth.uid() = leader_id`). |
| **`public.user_roadmap_progress`**| Rekam jejak modul belajar yang diselesaikan, skor kuis, dan status kelulusan. | - `SELECT/INSERT/UPDATE/DELETE`: Terisolasi hanya untuk pemilik progres (`auth.uid() = user_id`). |
| **`public.chat_conversations`** | Daftar sesi tanya-jawab antara pengguna dengan CyberBot AI. | - `ALL`: Terisolasi penuh untuk pemilik percakapan (`auth.uid() = user_id`). |
| **`public.chat_messages`** | Riwayat pesan dan balasan AI di dalam percakapan tertentu. | - `ALL`: Terisolasi penuh untuk pemilik percakapan (`auth.uid() = user_id`). |
| **`storage.buckets: community-media`** | Wadah penyimpanan berkas media gambar dan video (hingga 50 MB). | - `SELECT`: Terbuka untuk umum.<br>- `INSERT/UPDATE/DELETE`: Dibatasi pada folder ID pengguna (`(storage.foldername(name))[1] = auth.uid()`). |

---

## Struktur Direktori <a id="struktur-direktori"></a>

```plaintext
cyberhub/
├── app/                                  # Rute aplikasi & navigasi (Expo Router)
│   ├── (auth)/                           # Layar autentikasi pengguna
│   │   ├── _layout.tsx                   # Layout navigasi autentikasi
│   │   ├── login.tsx                     # Layar masuk akun & Google OAuth
│   │   └── register.tsx                  # Layar pendaftaran akun baru & OTP
│   ├── (tabs)/                           # Layar navigasi tab utama
│   │   ├── _layout.tsx                   # Konfigurasi tab bar bawah
│   │   ├── index.tsx                     # Beranda: Feed writeup & filter kategori
│   │   ├── roadmap.tsx                   # Daftar jalur belajar & modul spesialisasi
│   │   ├── chatbot.tsx                   # Konsultasi interaktif CyberBot AI
│   │   └── profile.tsx                   # Statistik pengguna, bookmark, & pengaturan
│   ├── auth/                             # Handler callback autentikasi
│   │   ├── callback.tsx                  # Handler OAuth redirect PKCE
│   │   └── reset-password.tsx            # Layar pemulihan kata sandi
│   ├── ctf/                              # Modul CTF Matchmaking
│   │   ├── index.tsx                     # Direktori pencarian tim kompetisi
│   │   └── create.tsx                    # Formulir publikasi rekrutmen tim
│   ├── learning/                         # Modul materi belajar & kuis
│   │   └── [focus]/                      # Jalur fokus spesialisasi (websec, forensics, dll)
│   │       └── [module].tsx              # Halaman detail materi, lab, & kuis interaktif
│   ├── settings/                         # Pengaturan aplikasi
│   │   └── index.tsx                     # Preferensi tema (Dark/Light) & bahasa
│   ├── writeup/                          # Detail & formulir penulisan writeup
│   │   ├── [id].tsx                      # Tampilan baca writeup & komentar
│   │   └── create.tsx                    # Editor pembuatan artikel & unggah media
│   ├── +html.tsx                         # Injeksi reset HTML untuk platform web
│   ├── +not-found.tsx                    # Layar fallback 404 Cyber-themed
│   └── _layout.tsx                       # Root layout & penyedia konteks global
├── assets/                               # Berkas statis, font, & ikon aplikasi
│   ├── fonts/                            # Font SpaceMono-Regular
│   └── images/                           # Ikon aplikasi, splash screen, & favicon
├── components/                           # Komponen UI modular
│   ├── CyberMascot.tsx                   # Maskot animasi interaktif
│   ├── MediaAttachment.tsx               # Penampil media responsif (Gambar & Video)
│   ├── MicroPressable.tsx                # Komponen tombol dengan haptic feedback
│   └── ui/                               # Komponen antarmuka dasar
├── constants/                            # Konstanta aplikasi, konfigurasi, & modul
│   ├── Colors.ts                         # Skema palet warna mode Gelap & Terang
│   ├── chatbotCopy.ts                    # Teks sistem & panduan respon CyberBot
│   ├── dummyData.ts                      # Data awal demonstrasi aplikasi
│   ├── i18n.ts                           # Inisialisasi modul penerjemah i18next
│   ├── learningModules.ts                # Silabus kurikulum dan konten modul belajar
│   ├── learningQuizzes.ts                # Bank soal kuis evaluasi per modul
│   ├── learningReferences.ts             # Referensi standar industri (OWASP, NIST, CVE)
│   ├── localizedModules.ts               # Pemetaan modul multibahasa (ID, EN, ZH)
│   └── translations.ts                   # Kamus kosakata terjemahan lengkap
├── context/                              # State global (React Context API)
│   ├── AuthContext.tsx                   # State autentikasi sesi pengguna
│   ├── LearningProgressContext.tsx       # State pelacakan progres belajar & kuis
│   └── ThemeContext.tsx                  # State preferensi tema dan bahasa
├── lib/                                  # Utilitas logika & integrasi klien
│   ├── bookmarks.ts                      # Utilitas penyimpanan lokal bookmark writeup
│   ├── dateUtils.ts                      # Formatter tanggal multibahasa
│   ├── likes.ts                          # Handler sinkronisasi apresiasi (Likes)
│   └── supabase.ts                       # Klien Supabase & LargeSecureStoreAdapter
├── supabase/                             # Skrip infrastruktur backend Supabase
│   ├── functions/                        # Serverless Edge Functions
│   │   └── chatbot/                      # Edge function Gemini AI Deno runtime
│   └── migrations/                       # Skrip SQL DDL & kebijakan RLS
├── app.json                              # Konfigurasi aplikasi Expo & metadata CNG
├── package.json                          # Daftar pustaka & dependensi proyek
└── tsconfig.json                         # Konfigurasi kompilator TypeScript
```

---

## Panduan Instalasi & Menjalankan Aplikasi <a id="panduan-instalasi--menjalankan-aplikasi"></a>

### 1. Prasyarat Sistem <a id="1-prasyarat-sistem"></a>
Pastikan perangkat komputer Anda telah terinstal perangkat lunak berikut:
- **Node.js:** Versi `20.x` LTS atau yang lebih baru.
- **Package Manager:** `npm` (bawaan Node.js) atau `bun`.
- **Git:** Untuk manajemen kode sumber.
- **Aplikasi Expo Go:** Tersedia di Google Play Store (Android) atau Apple App Store (iOS), atau Android Emulator / iOS Simulator di lingkungan pengembang lokal.

### 2. Kloning Repositori & Instalasi Dependensi <a id="2-kloning-repositori--instalasi-dependensi"></a>
```bash
# 1. Kloning repositori proyek
git clone https://github.com/candra2006/cyberhub.git

# 2. Masuk ke direktori proyek
cd cyberhub

# 3. Instal semua paket dependensi yang dibutuhkan
npm install
```

### 3. Konfigurasi Variabel Lingkungan (.env) <a id="3-konfigurasi-variabel-lingkungan-env"></a>
Buat berkas bernama `.env` pada root direktori `cyberhub/` dengan mencontoh berkas `.env.example`:

```env
# URL Proyek Supabase Anda
EXPO_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co

# Kunci Anon / Publishable Supabase (sb_publishable_... atau eyJ...)
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=replace_with_sb_publishable_key

# Skema URL Redirect untuk Otentikasi Seluler (Deep Linking)
EXPO_PUBLIC_AUTH_REDIRECT_URL=cyberhub://auth/callback
```

> [!NOTE]
> **Konfigurasi Google OAuth:** aktifkan Google di Supabase Authentication -> Providers dan isi OAuth Client ID/Secret tipe **Web application** dari Google Cloud. Pada Google Cloud, tambahkan origin web lokal (alamat origin yang dibuka Expo, umumnya `http://localhost:8081`) serta URI callback Supabase `https://<project-ref>.supabase.co/auth/v1/callback`. Pada Supabase Authentication -> URL Configuration, masukkan `cyberhub://auth/callback`, origin web lokal diakhiri `/auth/callback` (misalnya `http://localhost:8081/auth/callback`), dan URL web produksi `/auth/callback` jika ada. Untuk uji Expo Go, izinkan redirect development `exp://**`; batasi ke URL skema `cyberhub://auth/callback` untuk development/production build. `EXPO_PUBLIC_AUTH_REDIRECT_URL` dipakai pada build aplikasi, sementara Expo Go memilih URL sementara dari Metro otomatis. Sesudah mengubah `.env`, mulai ulang Metro dengan `npx expo start -c`.

> Di VS Code, jalankan `npx expo start`, tekan `w` untuk membuka situs di Chrome biasa, atau pindai QR untuk Expo Go di ponsel pada jaringan yang sama. Jangan uji Google OAuth dari webview Preview VS Code: Google memblokir OAuth di embedded webview. Jika consent screen masih memberi 403, buka Google Cloud -> Google Auth Platform -> Audience, pilih External untuk pengguna umum, lalu tambahkan akun Google yang dipakai sebagai Test user saat status aplikasi Testing. Cocokkan URL callback dengan Redirect URLs Supabase dan pastikan Google Provider sudah menyimpan Client ID/Secret. Gunakan development build atau production build untuk deep link `cyberhub://` yang stabil; Expo Go memakai URL sementara.

### 4. Konfigurasi Database Supabase & Storage <a id="4-konfigurasi-database-supabase--storage"></a>
Jika Anda menggunakan instance Supabase mandiri, jalankan migrasi SQL yang tersedia di folder `supabase/migrations/`:
1. Buka SQL Editor pada dashboard Supabase.
2. Jalankan skrip migrasi berurutan mulai dari `20261101000000_profiles_auth_trigger.sql` hingga migrasi terbaru `20261119100000_community_media.sql`.
3. Pastikan bucket storage `community-media` telah aktif dengan status publik dan batas ukuran berkas 50 MB (52.428.800 bytes).
4. Untuk mengaktifkan fitur AI Mentor, terapkan Edge Function pada folder `supabase/functions/chatbot/` dan konfigurasikan secret `GEMINI_API_KEY`.

### 5. Menjalankan Server Development <a id="5-menjalankan-server-development"></a>
Jalankan bundler Metro Expo untuk memulai server pengembangan:

```bash
# Menjalankan Expo CLI
npx expo start
```

Setelah antarmuka Metro bundler muncul di terminal:
- Pindai kode QR menggunakan kamera ponsel atau aplikasi Expo Go (Android/iOS).
- Tekan tombol `a` untuk membuka pada Android Emulator.
- Tekan tombol `i` untuk membuka pada iOS Simulator.
- Tekan tombol `w` untuk membuka pada Web Browser.

---

## Validasi Kualitas Kode & Pengujian <a id="validasi-kualitas-kode--pengujian"></a>

Untuk memastikan stabilitas, performa optimal, dan kepatuhan standar industri, proyek ini menerapkan serangkaian pengujian statis dan dinamis:

```bash
# 1. Pemeriksaan Keselarasan Tipe TypeScript
npx tsc --noEmit
# Status: 0 Errors (Lolos audit pengetikan ketat TypeScript)

# 2. Analisis Kualitas Kode & Linting ESLint
npx eslint .
# Status: 0 Errors (Bebas peringatan pelanggaran gaya dan dependensi hooks)

# 3. Diagnosis Dependensi & Konfigurasi Expo
npx expo-doctor
# Status: Semua dependensi dan plugin CNG tersinkronisasi sempurna
```

### Rangkuman Pembersihan & Optimasi Kode:
- **Zero Dead Code:** Penghapusan komponen template yang tidak digunakan dan penyelarasan stubs modular.
- **React 19 Safe State Update:** Menghilangkan cascading render loops pada `LearningProgressContext` dan `AuthContext`.
- **Large Storage Safety:** Penggunaan `LargeSecureStoreAdapter` untuk mencegah kegagalan penyimpanan payload token autentikasi di Android Keystore dan iOS Keychain.

---

## Praktik Keamanan & Privasi Data <a id="praktik-keamanan--privasi-data"></a>

Aplikasi CyberHUB mengimplementasikan prinsip Security by Design dan Defense in Depth:
1. **Row-Level Security (RLS) Menyeluruh:** Setiap akses baca dan modifikasi data dibatasi di level database engine PostgreSQL, mencegah pengubahan data lintas pengguna meskipun API key publik digunakan.
2. **PKCE Flow (Proof Key for Code Exchange):** Pertukaran token autentikasi mobile menggunakan protokol otorisasi PKCE untuk melindungi dari ancaman pembajakan kode otorisasi (authorization code interception).
3. **Penyimpanan Kredensial Terenkripsi:** Token akses dan refresh disimpan dalam storage terenkripsi hardware tingkat OS melalui `expo-secure-store`.
4. **Validasi Media & Pembatasan Tipe:** File upload pada bucket storage dibatasi hanya untuk format gambar dan video terverifikasi dengan ukuran maksimum 50 MB per berkas.
5. **AI Safety Boundaries:** CyberBot diprogram untuk menolak pembuatan malware dan instruksi peretasan destruktif, dengan fokus eksklusif pada pembinaan etika dan pertahanan siber.

---

## Kontribusi <a id="kontribusi"></a>

Kontribusi untuk pengembangan platform CyberHUB sangat terbuka bagi siapa saja:
1. Fork repositori ini.
2. Buat branch fitur baru (`git checkout -b feature/FiturKerenAnda`).
3. Lakukan commit perubahan (`git commit -m "feat: Menambahkan modul analisis kriptografi modern"`).
4. Pastikan `npx tsc --noEmit` dan `npx eslint .` lulus tanpa error.
5. Push branch Anda (`git push origin feature/FiturKerenAnda`).
6. Ajukan Pull Request baru dengan deskripsi perubahan yang jelas.

---

## Lisensi <a id="lisensi"></a>

Proyek CyberHUB ini dilisensikan di bawah ketentuan MIT License. Anda bebas menggunakan, memodifikasi, dan mendistribusikan kode ini untuk tujuan akademis, riset, maupun pengembangan perangkat lunak dengan tetap menyertakan atribusi hak cipta asli.

Hak Cipta (c) 2026 Candra Sya'bana Putra Gunadi & Kontributor CyberHUB.

<p align="center">
  <a href="LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge&logo=opensourceinitiative&logoColor=white" alt="MIT License" />
  </a>
</p>
