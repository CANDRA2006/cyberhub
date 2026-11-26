# CyberHUB — Mobile Cybersecurity Learning & Community Platform

[![Expo SDK](https://img.shields.io/badge/Expo-SDK%2058-blue.svg)](https://expo.dev/)
[![React Native](https://img.shields.io/badge/React%20Native-0.88.1-61DAFB.svg)](https://reactnative.dev/)
[![React](https://img.shields.io/badge/React-19.3.0-61DAFB.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-blue.svg)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Backend-Supabase-3ECF8E.svg)](https://supabase.com/)

---

## 📋 Student Credentials

| Information | Details |
| :--- | :--- |
| **Student Name** | Candra Sya'bana Putra Gunadi |
| **Student ID (NIM)** | 60324042 |
| **Course** | Platform-Based Programming (*Pemrograman Berbasis Platform*) |
| **Class** | B |
| **Project Title** | CyberHUB: Cybersecurity Education Platform, CTF Matchmaking, & AI Mentor Assistant |

---

## 🎯 Project Overview

**CyberHUB** is a cross-platform mobile application built with **Expo (React Native)** and **Supabase**, engineered as a comprehensive digital ecosystem for cybersecurity enthusiasts, students, and practitioners.

The platform unifies structured learning roadmaps, technical writeup sharing, Capture The Flag (CTF) tournament team recruitment, and an interactive defensive AI mentor focused on authorized practice and ethical hacking.

---

## ✨ Key Features (Final Release)

### 1. 🛡️ Community Feed & Technical Writeups
- **Topic Categories:** Real-time filtering by *WebSec*, *Forensics*, *Crypto*, *OSINT*, and *NetworkSec*.
- **Rich Media & Markdown:** Theme-adaptive Markdown parser with code highlighting (SpaceMono font) and video/image attachments (up to 50 MB).
- **Social Engagement Layer (New):**
  - **Like & Upvote Counter:** Instant haptic feedback with real-time like counts synchronized to the Supabase database.
  - **Bookmarks / Saved Articles:** Save writeups to a private offline/online collection.
  - **Saved Filter Tab:** Direct category filter on the home screen to access favorited writeups.
  - **Native & Clipboard Sharing:** Share writeup URLs directly to social media apps or copy link to clipboard.
  - **Author Post Management:** Authors can safely delete their writeups with confirmation alerts.

### 2. 🗺️ Structured Learning Roadmaps
- **4 Specialization Tracks:** Web Security, Digital Forensics, Cryptography, and Network Security.
- **Accredited Curricula:** Objectives, lab guidelines, technical standards (OWASP, NIST, ISO), and real-world CVE case studies.
- **Interactive Quizzes & Practice:** Instant feedback quizzes and hands-on practice completion toggles.
- **Offline-First Synchronization:** Learning progress caches locally in `AsyncStorage` and seamlessly syncs to Supabase.

### 3. 🚩 CTF Matchmaking
- **Team Directory:** Filter teams by event targets and required skill sets (*Web, Pwn, Reverse, Forensics, Crypto*).
- **Recruitment Publication:** Open recruitments with custom descriptions and media attachments.
- **Auto-Protocol Contact Links:** Intelligent URL normalization for contact links (WhatsApp, Telegram, Discord).
- **Team Leadership Management:** Team leaders can close and delete their recruitment posts at any time.

### 4. 🤖 CyberBot — AI Security Mentor
- **LLM-Powered:** Integrated with Google Gemini via Supabase Edge Functions.
- **Defensive Guidance:** Built to teach remediation techniques, safe coding practices, and ethical boundaries.
- **Persistent Chat Sessions:** Cloud-stored conversation history accessible across sessions.

### 5. 🔐 Authentication & User Profile
- **Flexible Sign-in:** 6-digit email OTP verification, secure password auth, Google OAuth SSO, and Guest Mode.
- **Enterprise-Grade Token Security:** PKCE auth flow with large chunking storage adapter (`LargeSecureStoreAdapter`).
- **Live Profile Analytics:** Automated calculation of published writeups, total likes received, and learning milestones completed.

### 6. 🌐 Multilingual & Adaptive Design
- **3 Supported Languages:** Indonesian (`ID`), English (`EN`), and Chinese (`ZH`) with real-time switching.
- **Dark & Light Cyber Themes:** High-contrast aesthetic with custom blur and elevation treatments.
- **BigTech Error Resilience:** Industry-standard error boundary screens with animated mascot and responsive 404 views.

---

## 🏗️ Architecture & Technology Stack

```
CyberHUB Mobile App
├── Frontend Layer (Expo SDK 58 / React Native 0.88.1 / React 19)
│   ├── Navigation: Expo Router (File-based Routing)
│   ├── UI & Animations: React Native Reanimated & Safe Area Context
│   ├── Icons & Media: Vector Icons (Feather, Ionicons) & Expo Image Picker
│   └── Internationalization: i18next & react-i18next (ID, EN, ZH)
│
├── Client Data Layer
│   ├── Secure Store: expo-secure-store (PKCE Auth Tokens)
│   ├── Cache & Offline Queue: @react-native-async-storage/async-storage
│   └── State Management: Context API (Auth, Theme, LearningProgress)
│
└── Backend Services (Supabase)
    ├── Auth Service: Email OTP, Password, Google OAuth
    ├── Database: PostgreSQL with Row-Level Security (RLS)
    ├── Storage: S3-Compatible Bucket 'community-media'
    └── Edge Compute: Deno Runtime with Google Gemini AI
```

---

## 📁 Directory Structure

```plaintext
cyberhub/
├── app/                              # Application routes (Expo Router)
│   ├── (auth)/                       # Authentication screens (Login, Register)
│   ├── (tabs)/                       # Tab navigators (Home, Roadmap, Chatbot, Profile)
│   ├── auth/                         # OAuth callbacks & Password recovery
│   ├── ctf/                          # CTF Matchmaking and recruitment creation
│   ├── learning/[focus]/[module].tsx # Module details & interactive quizzes
│   ├── settings/                     # Appearance and language configuration
│   ├── writeup/                      # Writeup details & creation editor
│   ├── +html.tsx                     # Server-side HTML reset for web
│   ├── +not-found.tsx                # Cyber-themed 404 page
│   └── _layout.tsx                   # Root navigation layout and providers
├── assets/                           # Fonts (SpaceMono) and app icons
├── components/                       # Modular UI components (Mascot, Media, MicroPressable)
├── constants/                        # Color palettes, module content, and translations
├── context/                          # Global contexts (Auth, Theme, LearningProgress)
├── lib/                              # Client utilities (supabase, likes, bookmarks, dateUtils)
├── supabase/                         # Database migrations and Edge Functions
│   ├── functions/chatbot/            # Gemini AI Edge Function
│   └── migrations/                   # DDL scripts and RLS security policies
├── app.json                          # Expo configuration & plugins
├── package.json                      # Project dependencies
└── tsconfig.json                     # TypeScript strict configuration
```

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js** v20.x or higher.
- **npm** or **bun**.
- **Expo Go** app on a physical mobile device, or Android Emulator / iOS Simulator.

### 2. Dependency Installation
```bash
cd cyberhub
npm install
```

### 3. Environment Variables Setup
Create a `.env` file in the `cyberhub/` directory based on `.env.example`:
```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-supabase-publishable-or-anon-key
EXPO_PUBLIC_AUTH_REDIRECT_URL=cyberhub://auth/callback
EXPO_PUBLIC_WEB_APP_URL=https://cyberhub.expo.app
```

### 4. Running the Development Server
```bash
# Launch Metro bundler
npx expo start

# Press 'a' for Android, 'i' for iOS, or 'w' for Web
```

---

## 🧪 Code Quality & Test Validation

The codebase has undergone rigorous white-box and black-box verification:

1. **TypeScript Typecheck:**
   ```bash
   npx tsc --noEmit
   # Output: Exit code 0 (Zero type errors)
   ```
2. **ESLint Static Analysis:**
   ```bash
   npx eslint .
   # Output: Exit code 0 (Zero lint errors)
   ```
3. **Dead Code Elimination:**
   - Unused Expo starter components have been replaced with clean no-op stubs.
   - React 19 cascading state update issues have been completely resolved.

---

## 📜 License

Distributed under the [MIT License](file:///D:/CyberHUB/cyberhub/LICENSE). Built for academic submission and educational purposes.
