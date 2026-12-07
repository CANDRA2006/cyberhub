# CyberHUB — Mobile Cybersecurity Learning & Community Platform

<p align="center">
  <img src="assets/brand/logo.svg" alt="CyberHUB Logo" width="300" />
</p>

<p align="center">
  <b>Cross-Platform Mobile Ecosystem for Cybersecurity Education, CTF Matchmaking, & AI Mentorship</b>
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
  <b>English Documentation</b> | <a href="README.md"><b>Dokumentasi Bahasa Indonesia (README.md)</b></a>
</p>

---

## Student Credentials <a id="student-credentials"></a>

| Information | Details |
| :--- | :--- |
| **Student Name** | Candra Sya'bana Putra Gunadi |
| **Student ID (NIM)** | 60324042 |
| **Course** | Platform-Based Programming (*Pemrograman Berbasis Platform*) |
| **Class** | B |
| **Project Title** | CyberHUB: Cybersecurity Education Platform, CTF Matchmaking, & AI Mentor Assistant |
| **Framework & Engine** | Expo SDK 58 (React Native 0.88.1, React 19) & Supabase |

---

## Table of Contents <a id="table-of-contents"></a>

- [Project Overview](#project-overview)
  - [App Preview](#app-preview)
- [Key Features](#key-features)
  - [1. Community Feed & Technical Writeups](#1-community-feed--technical-writeups)
  - [2. Structured Learning Roadmaps](#2-structured-learning-roadmaps)
  - [3. CTF Matchmaking & Team Recruitment](#3-ctf-matchmaking--team-recruitment)
  - [4. CyberBot — AI Security Mentor](#4-cyberbot--ai-security-mentor)
  - [5. Authentication & Session Security](#5-authentication--session-security)
  - [6. User Profile & Live Analytics](#6-user-profile--live-analytics)
  - [7. Multilingual & Adaptive UI](#7-multilingual--adaptive-ui)
- [Architecture & Technology Stack](#architecture--technology-stack)
- [Database Schema & Security Policies (RLS)](#database-schema--security-policies-rls)
- [Directory Structure](#directory-structure)
- [Installation & Getting Started](#installation--getting-started)
  - [1. Prerequisites](#1-prerequisites)
  - [2. Clone & Dependency Installation](#2-clone--dependency-installation)
  - [3. Environment Variables (.env)](#3-environment-variables-env)
  - [4. Supabase Setup (Database & Storage)](#4-supabase-setup-database--storage)
  - [5. Running the Development Server](#5-running-the-development-server)
- [Code Quality & Test Validation](#code-quality--test-validation)
- [Security Practices & Data Privacy](#security-practices--data-privacy)
- [Contributing](#contributing)
- [License](#license)

---

## Project Overview <a id="project-overview"></a>

**CyberHUB** is a high-performance cross-platform mobile application engineered specifically for students, cybersecurity researchers, and technical enthusiasts.

In the rapidly evolving domain of information security, learners frequently face fragmented educational resources, isolation when attempting to assemble competitive Capture The Flag (CTF) tournament teams, and a lack of immediate, ethical defensive guidance. CyberHUB consolidates these vital needs into a unified, responsive, and secure mobile ecosystem:

1. **Curated Learning Roadmaps:** Practical hands-on paths spanning foundational to advanced security domains with integrated quizzes and lab scenarios.
2. **Community Knowledge Sharing:** Collaborative technical writeups, penetration test case studies, and CVE analysis with rich markdown support.
3. **CTF Matchmaking Hub:** Direct recruitment platform to discover teammates based on specialized skill tracks and verified contact protocols.
4. **Interactive AI Mentorship (CyberBot):** Serverless Google Gemini LLM assistant fine-tuned for defensive security, code remediation, and authorized security research.

### App Preview <a id="app-preview"></a>

<p align="center">
  <img src="preview/Beranda.jpeg" alt="Home Feed" width="200" />
  <img src="preview/Modul.jpeg" alt="Learning Modules" width="200" />
  <img src="preview/Modul_2.jpeg" alt="Module Details" width="200" />
</p>
<p align="center">
  <img src="preview/CTF.jpeg" alt="CTF Matchmaking" width="200" />
  <img src="preview/Chatbot.jpeg" alt="CyberBot AI" width="200" />
  <img src="preview/Upload.jpeg" alt="Upload Writeup" width="200" />
</p>
<p align="center">
  <img src="preview/Profil.jpeg" alt="User Profile" width="200" />
  <img src="preview/Settings.jpeg" alt="Settings" width="200" />
  <img src="preview/Settings_2.jpeg" alt="Additional Settings" width="200" />
</p>

---

## Key Features <a id="key-features"></a>

### 1. Community Feed & Technical Writeups <a id="1-community-feed--technical-writeups"></a>
- **5 Specialization Categories:** Real-time filtering by security domains:
  - `WebSec`: Web application security (SQL Injection, XSS, CSRF, SSRF, IDOR, OAuth flaws).
  - `Forensics`: Digital forensics, memory analysis, network PCAP packet inspection, and steganography.
  - `Crypto`: Classical ciphers, modern cryptography, RSA vulnerabilities, and cryptographic hash analysis.
  - `OSINT`: Open-source intelligence, footprinting, reconnaissance, and investigative methodologies.
  - `NetworkSec`: Network protocols, Wi-Fi auditing, firewall configuration, and tunneling techniques.
- **Rich Markdown Engine:** Tailored typography with syntax-highlighted code blocks using monospace font (SpaceMono), blockquotes, tables, and inline hyperlinks.
- **High-Capacity Media Uploads (up to 50 MB):** Direct upload of demonstrative images and technical walkthrough videos backed by Supabase Storage.
- **Full Social Engagement Suite:**
  - **Like & Upvote Counter:** Instant haptic feedback with server-synchronized like tallies.
  - **Bookmark Collection:** Save writeups to a personal collection accessible across devices and offline.
  - **Saved Filter Tab:** Immediate one-tap access to bookmarked articles directly from the main feed filter bar.
  - **Native Sharing & Copy Link:** Share writeups natively via system dialogs or copy URLs directly to the clipboard.
  - **Safe Author Post Management:** Authors can safely delete their own publications with a confirmation alert modal.

### 2. Structured Learning Roadmaps <a id="2-structured-learning-roadmaps"></a>
- **4 Specialization Tracks:**
  - Web Application Security Fundamentals & Advanced Exploits
  - Digital Forensics & Incident Response (DFIR)
  - Applied Cryptography & Cryptanalysis
  - Network Defense & Penetration Testing
- **Accredited Curricula:**
  - **Learning Objectives:** Explicit skill outcomes defined for every module.
  - **Hands-on Lab Environments:** Guided setups using containerized environments (Docker) and sandboxed virtual machines.
  - **Technical Industry Standards:** Rooted in recognized frameworks such as OWASP Top 10, NIST Special Publications (SP 800), and ISO/IEC 27001.
  - **Real-World CVE Case Studies:** In-depth breakdown of historical vulnerabilities (e.g., Log4Shell CVE-2021-44228, Heartbleed, EternalBlue MS17-010).
- **Interactive Knowledge Quizzes:** Comprehensive multiple-choice quizzes evaluating comprehension with automated grading and explanations.
- **Practical Task Checklist:** Interactive checklist enabling learners to track individual lab milestone completions.
- **Offline-First Synchronization:** Progress records persist locally in `AsyncStorage` and automatically synchronize with Supabase (`user_roadmap_progress`) once network connectivity is re-established.

### 3. CTF Matchmaking & Team Recruitment <a id="3-ctf-matchmaking--team-recruitment"></a>
- **Smart Team Directory:** Search and filter active recruitment posts by tournament targets (Gemastik, CTFTime, Cyber Jawara), team goals, and open skill roles.
- **Standardized CTF Roles:**
  - Web Exploitation
  - Binary Exploitation (Pwn)
  - Reverse Engineering (Rev)
  - Digital Forensics
  - Cryptography
  - Miscellaneous / OSINT
- **Auto-Protocol Contact Normalization:** Automatically standardizes recruitment contact links:
  - Phone numbers are transformed into direct `https://wa.me/...` WhatsApp links.
  - Telegram handles are converted into `https://t.me/...` URLs.
  - Discord server invites (`discord.gg/...`) are validated and cleaned.
- **Team Leadership Controls:** Team captains maintain complete authority to update vacancy criteria or close listings when slots are filled.

### 4. CyberBot — AI Security Mentor <a id="4-cyberbot--ai-security-mentor"></a>
- **Google Gemini LLM Integration:** Executed serverlessly in the Deno runtime via Supabase Edge Functions for minimal latency and maximum scalability.
- **Defensive & Ethical Guardrails:**
  - Instructs on vulnerability remediation, secure coding practices, and defensive configuration.
  - Strictly adheres to ethical AI boundaries by declining unauthorized weaponization or black-hat exploit development.
- **Cloud-Persisted Conversations:** Chat sessions are systematically organized and stored in PostgreSQL (`chat_conversations` and `chat_messages`), enabling seamless continuation across logins.

### 5. Authentication & Session Security <a id="5-authentication--session-security"></a>
- **Multiple Sign-In Pathways:**
  - Secure Email and encrypted password credentials.
  - 6-digit email OTP verification flow.
  - Google OAuth Single Sign-On (SSO) utilizing the PKCE authorization standard.
  - Guest Mode for immediate platform preview without upfront registration.
- **Chunked Keychain Storage (`LargeSecureStoreAdapter`):**
  - Overcomes per-item size restrictions of `expo-secure-store` by fragmenting auth session tokens into 1800-byte encrypted chunks in iOS Keychain / Android Keystore.
  - Graceful fallback for Web platforms using `AsyncStorage`.
- **Automated Profile Provisioning:** PostgreSQL database trigger `on_auth_user_created` automatically generates user profile records upon account creation.

### 6. User Profile & Live Analytics <a id="6-user-profile--live-analytics"></a>
- **Real-Time Achievement Metrics:**
  - Total count of authored community writeups.
  - Cumulative upvotes and appreciation received from readers.
  - Percentage of completed roadmap learning modules.
- **Profile Customization:**
  - Primary security specialization designation.
  - Profile avatar and social contact links.

### 7. Multilingual & Adaptive UI <a id="7-multilingual--adaptive-ui"></a>
- **Full Internationalization (3 Languages):**
  - Indonesian (`id`)
  - English (`en`)
  - Chinese / Mandarin (`zh`)
  - Instant language switching across all menus, educational content, and system dialogues without application reload.
- **Dark & Light Cyber Themes:**
  - Dark Cyber Aesthetic: Deep dark `#0B0F17` palette with high-contrast `#00F0FF` cyan and `#00FF9D` neon accents.
  - Light Clean Mode: Crisp contrast conforming to WCAG accessibility guidelines.
- **Animated Mascot (`CyberMascot`):**
  - Contextual animated mascot providing friendly feedback during loading states, empty query results, and 404 route errors.

---

## Architecture & Technology Stack <a id="architecture--technology-stack"></a>

CyberHUB leverages a modern, decoupled architecture designed for high availability, security, and smooth user interactions:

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

## Database Schema & Security Policies (RLS) <a id="database-schema--security-policies-rls"></a>

The database is powered by PostgreSQL with strict Row-Level Security (RLS) applied to every table to ensure granular authorization:

| Table / Object Name | Description | Row-Level Security (RLS) Policies |
| :--- | :--- | :--- |
| **`public.profiles`** | User credentials, username, avatar reference, and chosen specializations. | - `SELECT`: Public (author profiles).<br>- `INSERT/UPDATE`: Account owner only (`auth.uid() = id`). |
| **`public.posts`** | Community writeups, Markdown content, topic categories, tags, and media. | - `SELECT`: Public.<br>- `INSERT/UPDATE/DELETE`: Writeup author only (`auth.uid() = user_id`). |
| **`public.ctf_teams`** | CTF team listings, required skill roles, target tournaments, and contacts. | - `SELECT`: Public.<br>- `INSERT`: Authenticated users.<br>- `UPDATE/DELETE`: Team leader only (`auth.uid() = leader_id`). |
| **`public.user_roadmap_progress`**| Module completion logs, quiz scores, and certificate progress. | - `SELECT/INSERT/UPDATE/DELETE`: Strictly isolated to progress owner (`auth.uid() = user_id`). |
| **`public.chat_conversations`** | User chat conversation sessions with CyberBot AI. | - `ALL`: Strictly isolated to conversation owner (`auth.uid() = user_id`). |
| **`public.chat_messages`** | Individual user prompts and AI responses within a conversation. | - `ALL`: Strictly isolated to message owner (`auth.uid() = user_id`). |
| **`storage.buckets: community-media`** | Object storage for image and video attachments (up to 50 MB). | - `SELECT`: Public access.<br>- `INSERT/UPDATE/DELETE`: Restricted to user's assigned folder prefix (`(storage.foldername(name))[1] = auth.uid()`). |

---

## Directory Structure <a id="directory-structure"></a>

```plaintext
cyberhub/
├── app/                                  # App screens and routes (Expo Router)
│   ├── (auth)/                           # Authentication flow
│   │   ├── _layout.tsx                   # Auth stack layout
│   │   ├── login.tsx                     # Sign-in & Google OAuth screen
│   │   └── register.tsx                  # Sign-up & OTP verification screen
│   ├── (tabs)/                           # Bottom tab navigation screens
│   │   ├── _layout.tsx                   # Tab bar navigator configuration
│   │   ├── index.tsx                     # Feed home: Writeups & category filters
│   │   ├── roadmap.tsx                   # Learning roadmaps & track index
│   │   ├── chatbot.tsx                   # CyberBot AI mentor consultation
│   │   └── profile.tsx                   # Profile stats, bookmarks, & settings
│   ├── auth/                             # Auth redirect handling
│   │   ├── callback.tsx                  # OAuth callback & PKCE exchange
│   │   └── reset-password.tsx            # Password reset screen
│   ├── ctf/                              # CTF Matchmaking module
│   │   ├── index.tsx                     # Team directory & role search
│   │   └── create.tsx                    # Team recruitment publication editor
│   ├── learning/                         # Learning module detail & quiz screens
│   │   └── [focus]/                      # Specialization focus (websec, forensics, etc.)
│   │       └── [module].tsx              # Detailed lab guide & interactive quiz
│   ├── settings/                         # Application settings
│   │   └── index.tsx                     # Appearance (Dark/Light) & language picker
│   ├── writeup/                          # Technical writeup reader & publisher
│   │   ├── [id].tsx                      # Full writeup article view & comments
│   │   └── create.tsx                    # Markdown editor & media attachment uploader
│   ├── +html.tsx                         # Web platform HTML reset wrapper
│   ├── +not-found.tsx                    # Cyber-themed 404 screen
│   └── _layout.tsx                       # Root layout & global context providers
├── assets/                               # Static fonts and imagery
│   ├── fonts/                            # SpaceMono-Regular font
│   └── images/                           # App icons, splash screens, and favicons
├── components/                           # Reusable UI component library
│   ├── CyberMascot.tsx                   # Animated interactive mascot
│   ├── MediaAttachment.tsx               # Adaptive image/video renderer
│   ├── MicroPressable.tsx                # Haptic-enabled pressable component
│   └── ui/                               # Atomic UI primitives
├── constants/                            # Constants, configuration, and module data
│   ├── Colors.ts                         # Color tokens for Dark and Light palettes
│   ├── chatbotCopy.ts                    # AI system prompts and guardrails
│   ├── dummyData.ts                      # Demonstration seed data
│   ├── i18n.ts                           # i18next internationalization setup
│   ├── learningModules.ts                # Curriculum content and module details
│   ├── learningQuizzes.ts                # Assessment quizzes per module
│   ├── learningReferences.ts             # References to standards (OWASP, NIST, CVE)
│   ├── localizedModules.ts               # Multi-language module mappings (ID, EN, ZH)
│   └── translations.ts                   # Complete localization dictionaries
├── context/                              # Global state providers (React Context API)
│   ├── AuthContext.tsx                   # Authentication session and user state
│   ├── LearningProgressContext.tsx       # Progress tracking & quiz evaluation state
│   └── ThemeContext.tsx                  # Theme mode and localization state
├── lib/                                  # Client integration and helper utilities
│   ├── bookmarks.ts                      # Offline/online bookmark management
│   ├── dateUtils.ts                      # Internationalized date formatter
│   ├── likes.ts                          # Like synchronization logic
│   └── supabase.ts                       # Supabase client & LargeSecureStoreAdapter
├── supabase/                             # Backend configuration and scripts
│   ├── functions/                        # Serverless Deno Edge Functions
│   │   └── chatbot/                      # Google Gemini AI Edge Function handler
│   └── migrations/                       # SQL migrations & RLS security definitions
├── app.json                              # Expo app configuration and CNG plugins
├── package.json                          # Project dependencies and script declarations
└── tsconfig.json                         # Strict TypeScript configuration
```

---

## Installation & Getting Started <a id="installation--getting-started"></a>

### 1. Prerequisites <a id="1-prerequisites"></a>
Ensure your environment meets the following specifications:
- **Node.js:** `20.x` LTS or higher.
- **Package Manager:** `npm` (packaged with Node.js) or `bun`.
- **Git:** For source control management.
- **Expo Go App:** Installed on your physical Android or iOS device, or an active Android Emulator / iOS Simulator.

### 2. Clone & Dependency Installation <a id="2-clone--dependency-installation"></a>
```bash
# 1. Clone the project repository
git clone https://github.com/candra2006/cyberhub.git

# 2. Change into the application root directory
cd cyberhub

# 3. Install project dependencies
npm install
```

### 3. Environment Variables (.env) <a id="3-environment-variables-env"></a>
Create a `.env` file in the root `cyberhub/` directory based on `.env.example`:

```env
# Supabase Project Base URL
EXPO_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co

# Supabase Anon or Publishable Client Key (sb_publishable_... or eyJ...)
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=replace_with_sb_publishable_key

# Deep Link Scheme for Mobile Authentication Callbacks
EXPO_PUBLIC_AUTH_REDIRECT_URL=cyberhub://auth/callback
```

> [!NOTE]
> **Google OAuth setup:** enable Google under Supabase Authentication -> Providers and enter a Google Cloud **Web application** OAuth Client ID and Secret. In Google Cloud, add your local web origin (the origin Expo opens, usually `http://localhost:8081`) and the Supabase callback URI `https://<project-ref>.supabase.co/auth/v1/callback`. In Supabase Authentication -> URL Configuration, add `cyberhub://auth/callback`, your local web origin ending in `/auth/callback` (for example `http://localhost:8081/auth/callback`), and the production web callback if applicable. For Expo Go testing, allow the development redirect `exp://**`; keep `cyberhub://auth/callback` for development/production builds. `EXPO_PUBLIC_AUTH_REDIRECT_URL` is used by app builds, while Expo Go selects Metro's temporary URL automatically. Restart Metro with `npx expo start -c` after changing `.env`.

> In VS Code, run `npx expo start` and press `w` to open the site in regular Chrome, or scan the QR code with Expo Go on a phone connected to the same network. Do not test Google OAuth inside the VS Code Preview webview: Google blocks OAuth in embedded webviews. If the consent screen still returns 403, open Google Cloud -> Google Auth Platform -> Audience, choose External for general users, and add the Google account being used as a Test user while the app is in Testing status. Check that the callback URL matches Supabase Redirect URLs and that the Google Provider has the saved Client ID/Secret. Use a development or production build for the stable `cyberhub://` deep link; Expo Go uses a temporary URL.

### 4. Supabase Setup (Database & Storage) <a id="4-supabase-setup-database--storage"></a>
To link to your own Supabase cloud or local project:
1. Open the SQL Editor on your Supabase dashboard.
2. Execute the migration scripts located in `supabase/migrations/` sequentially from `20261101000000_profiles_auth_trigger.sql` to `20261119100000_community_media.sql`.
3. Verify that the storage bucket `community-media` is marked public with a 50 MB (52,428,800 bytes) file limit.
4. Deploy the Edge Function in `supabase/functions/chatbot/` and configure your `GEMINI_API_KEY` secret.

### 5. Running the Development Server <a id="5-running-the-development-server"></a>
Launch the Expo Metro bundler:

```bash
# Start development server
npx expo start
```

When the Metro CLI appears:
- Scan the printed QR code using the Expo Go application on your physical device.
- Press `a` to launch on an Android Emulator.
- Press `i` to launch on an iOS Simulator.
- Press `w` to open in a desktop Web Browser.

---

## Code Quality & Test Validation <a id="code-quality--test-validation"></a>

CyberHUB enforces rigorous code verification pipelines:

```bash
# 1. TypeScript Strict Static Type Checking
npx tsc --noEmit
# Result: 0 Errors (Strict type analysis clean)

# 2. ESLint Static Analysis & Code Standards
npx eslint .
# Result: 0 Errors (Fully compliant with React Native and React 19 standards)

# 3. Expo Doctor Diagnostics
npx expo-doctor
# Result: All packages and Continuous Native Generation plugins validated
```

### Refactoring & Stability Highlights:
- **Zero Dead Code:** Removed all boilerplate template components and replaced them with production stubs.
- **React 19 Safe State Transitions:** Eradicated cascading rendering issues across `LearningProgressContext` and `AuthContext`.
- **Large Auth Storage:** Integrated `LargeSecureStoreAdapter` to eliminate keychain size overflows on mobile operating systems.

---

## Security Practices & Data Privacy <a id="security-practices--data-privacy"></a>

CyberHUB adheres strictly to Defense in Depth and security-first engineering:
1. **Engine-Level Row-Level Security:** Every query and mutation is evaluated against owner-scoped policies directly within PostgreSQL.
2. **PKCE Authentication Flow:** Eliminates risks associated with authorization code interception in mobile deep link schemes.
3. **Hardware-Backed Encryption:** Tokens are stored within platform-native secure hardware elements (`expo-secure-store`).
4. **Strict Media Quarantine:** Media uploads are constrained strictly to verified image/video MIME types and constrained within author-named directories.
5. **Ethical AI Boundaries:** CyberBot refuses exploit synthesis for unauthorized targets and strictly guides users toward defensive remediation and authorized labs.

---

## Contributing <a id="contributing"></a>

Contributions to CyberHUB are warmly welcomed:
1. Fork the repository.
2. Create your dedicated feature branch (`git checkout -b feature/InnovativeFeature`).
3. Commit your changes (`git commit -m "feat: Add new digital forensics volatility module"`).
4. Run `npx tsc --noEmit` and `npx eslint .` to ensure compliance.
5. Push to the branch (`git push origin feature/InnovativeFeature`).
6. Open a comprehensive Pull Request detailing your enhancements.

---

## License <a id="license"></a>

This project is licensed under the terms of the **MIT License**. You are free to copy, modify, merge, publish, and distribute this software for educational, research, and non-commercial purposes, provided that the original copyright notice is retained.

Copyright (c) 2026 **Candra Sya'bana Putra Gunadi** & CyberHUB Contributors.

<p align="center">
  <a href="LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge&logo=opensourceinitiative&logoColor=white" alt="MIT License" />
  </a>
</p>
