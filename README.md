<div align="center">
  <img src="assets/fullstack-academy-official-logo.png" alt="FullStack Academy Logo" width="160" />

  # FullStack Academy — Digital Education System

  **A comprehensive, modern full-stack Learning Management System (LMS) and interactive digital education platform.**

  [![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
  [![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
  [![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)](https://expressjs.com/)
  [![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
  [![Socket.io](https://img.shields.io/badge/Socket.io-4.8-010101?logo=socket.io&logoColor=white)](https://socket.io/)
  [![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
</div>

---

## Overview

**FullStack Academy** (v2.1.0) is an end-to-end digital education platform built with **React 19**, **Express 5**, **MongoDB**, and **Socket.io**. It combines structured course delivery, real-time collaboration, AI-assisted learning (powered by Google Gemini), gamification, enterprise-grade authentication (2FA, WebAuthn Passkeys, OAuth), and Stripe payment processing into a unified web application.

<div align="center">
  <img src="assets/fullstack-academy-launch-poster.png" alt="FullStack Academy Launch Poster" width="720" />
</div>

---

## Key Features

### Learning Management & Course Delivery
- **Courses, Lessons & Categories**: Structured curriculum management with video lessons, sections, and categorized course catalogs.
- **Assessments & Grading**: Interactive quizzes, assignments, student submissions, and automated/instructor scoring.
- **Certificates**: Automated PDF certificate generation (`jsPDF`) upon course completion.
- **Study Tools**: Personal notes, flashcards, student projects, calendar scheduling, and collaborative study rooms.
- **Live Sessions**: Scheduled live classes and interactive sessions.

### AI & Gamification
- **AI Assistant & Chatbot**: Powered by Google Gemini (`@google/generative-ai`) for student support and learning assistance.
- **AI Mock Interviews**: Interactive AI-driven mock technical interviews (`/api/ai/mock-interviews`).
- **Gamification**: Points, badges, leaderboards, and progress tracking to boost learner engagement.

### Real-Time Communication
- **Live Messaging & Chat**: Real-time 1-on-1 and room-based chat with typing indicators via `Socket.io`.
- **Instant Notifications**: Real-time user notification rooms (`user_<id>`).

### Security & Authentication
- **Multi-Provider Auth**: Email/password JWT authentication, Google OAuth, and Microsoft MSAL.
- **Two-Factor Authentication (2FA)** & **WebAuthn / Passkeys** (`@simplewebauthn/server` & `@simplewebauthn/browser`).
- **Hardened API**: `helmet`, `express-rate-limit` (including strict `/api/auth` brute-force protection), `express-mongo-sanitize`, `xss-clean`, and admin audit logs.

### Payments, Community & Administration
- **Stripe Integration**: Checkout flows, promotions/coupons, and verified Stripe webhooks (`/api/payments/webhook`).
- **Community & Content**: Blog posts, comments, course reviews, newsletter subscriptions, instructor applications, and contact forms.
- **Admin Suite**: User/instructor management, analytics (`Recharts`), recycle bin recovery, and database backups.
- **Modern UX**: 3D elements (`Three.js` / `@react-three/fiber`), smooth animations (`Framer Motion`, `GSAP`), multi-language support (`i18next`), and Progressive Web App (`vite-plugin-pwa`) capabilities.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 7, Tailwind CSS 4, React Router 7, Radix UI, Framer Motion, GSAP, Three.js, Recharts, i18next, Socket.io Client |
| **Backend** | Node.js (ESM), Express 5, Mongoose 9 (MongoDB), Socket.io 4.8, JWT, Passport, WebAuthn, Nodemailer |
| **AI & Payments** | Google Generative AI (`@google/generative-ai`), Stripe |
| **Security** | Helmet, Express Rate Limit, Express Mongo Sanitize, XSS-Clean, bcryptjs |

---

## Project Structure

```text
FullStack Academy/
├── assets/                 # Official logo & launch poster assets
├── backend/                # Express 5 + MongoDB API server
│   ├── chatbot/            # AI chatbot modules
│   ├── config/             # App & database configuration
│   ├── controllers/        # Route controllers
│   ├── db/                 # Database helpers
│   ├── middleware/         # Auth, error handling & security middleware
│   ├── models/             # Mongoose schemas
│   ├── routes/             # 39+ modular REST API route files
│   ├── scripts/            # Utility & seeding scripts
│   ├── services/           # Business logic & external integrations
│   ├── templates/          # Email & document templates
│   ├── utils/              # Shared backend utilities
│   ├── validators/         # Request validation
│   ├── .env.example        # Backend environment template
│   └── server.js           # Entry point (Express + Socket.io)
├── frontend/               # React 19 + Vite 7 client application
│   ├── public/             # Static public assets & PWA manifest
│   ├── src/
│   │   ├── assets/         # Frontend images & media
│   │   ├── components/     # Reusable UI components
│   │   ├── constants/      # App constants
│   │   ├── context/        # React context providers
│   │   ├── features/       # Feature-based modules
│   │   ├── hooks/          # Custom React hooks
│   │   ├── layouts/        # Page layouts
│   │   ├── pages/          # Application pages
│   │   ├── routes/         # Client-side routing
│   │   ├── services/       # API client services
│   │   ├── styles/         # Global & component styles
│   │   └── utils/          # Frontend utilities
│   ├── .env.example        # Frontend environment template
│   └── vite.config.js      # Vite & PWA configuration
├── scripts/                # Root verification scripts
├── dev.bat                 # Windows quick-start launcher
├── package.json            # Root monorepo scripts (concurrently)
└── README.md               # System documentation
```

---

## Getting Started

### Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB** (local instance or MongoDB Atlas URI)
- **npm**

### 1. Clone the Repository
```bash
git clone https://github.com/Hassan-Abdikadir/FullStack-Academy.git
cd FullStack-Academy
```

### 2. Install Dependencies
Install dependencies for the root, backend, and frontend:
```bash
npm install
npm install --prefix backend
npm install --prefix frontend
```

### 3. Configure Environment Variables
Copy the example environment files and fill in your credentials:
```bash
# Backend
cp backend/.env.example backend/.env

# Frontend
cp frontend/.env.example frontend/.env
```

### 4. Run the Application
Start both the frontend (port `3000`) and backend (port `5000`) concurrently from the root directory:
```bash
npm run dev
```
Or on Windows, double-click `dev.bat`.

- **Frontend**: `http://localhost:3000`
- **Backend API**: `http://localhost:5000/api`

---

## Core API Modules

| Base Path | Description |
| :--- | :--- |
| `/api/auth`, `/api/auth/2fa`, `/api/webauthn` | Authentication, 2FA, and Passkeys |
| `/api/courses`, `/api/lessons`, `/api/categories` | Course catalog, lessons, and categories |
| `/api/enrollments`, `/api/assignments`, `/api/quizzes`, `/api/submissions`, `/api/scores` | Student enrollment and assessments |
| `/api/certificates` | Course completion certificates |
| `/api/ai`, `/api/ai/mock-interviews` | Gemini AI assistant and mock interviews |
| `/api/messages`, `/api/notifications`, `/api/live-sessions`, `/api/study-rooms` | Real-time chat, notifications, and live rooms |
| `/api/notes`, `/api/flashcards`, `/api/projects`, `/api/calendar` | Student productivity tools |
| `/api/gamification` | Points, badges, and leaderboards |
| `/api/payments`, `/api/promotions` | Stripe payments, webhooks, and discounts |
| `/api/admin`, `/api/admin/audit-logs`, `/api/admin/backup`, `/api/recycle-bin` | Administration, audit logs, and backups |

---

## Author

**Hassan Abdikadir**  
Hargeisa, Somaliland  
GitHub: [@Hassan-Abdikadir](https://github.com/Hassan-Abdikadir)
