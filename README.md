# Sri Venkateswara Swamy Temple, Yamnampet — Digital Temple Portal

A production-grade, full-stack digital temple portal designed for **Sri Venkateswara Swamy Temple, Yamnampet**. Built with high-concurrency booking safeguards, bilingual Telugu/English support, comprehensive administrative management, and a clean temple-themed interface.

---

## 🏛️ System Overview

- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS, Lucide Icons, QR Code generation
- **Backend**: Node.js, Express, TypeScript, Mongoose ODM
- **Primary Database**: **MongoDB Atlas** / Local MongoDB
- **Architecture**: Monorepo using npm workspaces (`client/` and `server/`)

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js >= 18.0.0
- MongoDB Atlas cluster URI OR Local MongoDB instance (`mongodb://localhost:27017`)

### 2. Configure Backend Environment
Navigate to `server/` and create `.env` from `.env.example`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/yamnampet_temple?retryWrites=true&w=majority
JWT_SECRET=your-secure-jwt-secret
JWT_REFRESH_SECRET=your-secure-jwt-refresh-secret
FRONTEND_URL=http://localhost:5173
```

### 3. Install Dependencies
```bash
# From the root directory:
npm install
```

### 4. Seed Database (Demo Data)
```bash
cd server
npm run seed
```

### 5. Start Development Servers
```bash
# From root (starts both frontend on :5173 and backend on :5000):
npm run dev

# Or independently:
cd server && npm run dev
cd client && npm run dev
```

---

## 🔑 Default Credentials (Development)

| Role | Email | Password | Permissions |
|---|---|---|---|
| **Super Admin** | `admin@svtemple.org` | `admin123` | Full administrative control, role management, settings, audit logs |
| **Devotee** | `ram@example.com` | `devotee123` | Booking history, profile management, personal QR passes |

---

## 🌟 Core Modules

1. **Seva & Darshan Catalog**: Browse daily and special sevas with transparent pricing, timings, dress code instructions, and Telugu translations.
2. **Atomic Booking System**: Prevents double-booking and slot overfilling with MongoDB transactional reservations.
3. **QR Check-in Passes**: Instant digital pass generation with verification token for temple entrance staff.
4. **Daily Timings & Dynamic Overrides**: Daily temple schedules with temporary override support for festivals and lunar eclipses.
5. **Festivals & Programs**: Multi-day festival schedules with timeline views (e.g., Brahmotsavams, Vaikunta Ekadasi).
6. **E-Donations (Hundi / Schemes)**: Dedicated schemes for Annadanam, Temple Maintenance, Nitya Deeparadhana, and Goshala with instant receipt generation.
7. **Bilingual Devotee Experience**: English and Telugu script support for sacred chants, seva names, and announcements.
8. **Admin Control Center**: Real-time stats, booking management, search & check-in, CSV reporting, and audit logs.

---

## 📜 Documentation
- [`docs/architecture.md`](docs/architecture.md) — Architecture & design
- [`docs/database.md`](docs/database.md) — MongoDB schema & collections
- [`docs/api.md`](docs/api.md) — Complete REST API reference
- [`docs/verification-needed.md`](docs/verification-needed.md) — Temple administration verification audit
- [`docs/booking-flow.md`](docs/booking-flow.md) — Concurrency & booking lifecycle
