# Architecture Overview

## Sri Venkateswara Swamy Temple, Yamnampet — Digital Temple Portal

### System Architecture

```
                                  ┌────────────────────────┐
                                  │      Web Browser       │
                                  │   (Desktop / Mobile)   │
                                  └───────────┬────────────┘
                                              │ HTTP / JSON
                                              ▼
                                  ┌────────────────────────┐
                                  │    Vite / React App    │
                                  │ (Tailwind, Lucide, QR) │
                                  └───────────┬────────────┘
                                              │ REST API / Axios
                                              ▼
                                  ┌────────────────────────┐
                                  │  Express + TypeScript  │
                                  │  (Security, JWT, Rate) │
                                  └───────────┬────────────┘
                                              │
                      ┌───────────────────────┴───────────────────────┐
                      │                                               │
                      ▼                                               ▼
          ┌────────────────────────┐                     ┌────────────────────────┐
          │     Mongoose ODM       │                     │     Auth & Services    │
          │ (Atomic Ops & Txns)    │                     │ (Booking / QR / Audit) │
          └───────────┬────────────┘                     └────────────────────────┘
                      │
                      ▼
          ┌────────────────────────┐
          │  MongoDB Atlas Cluster │
          │  (Replicated / Indexed)│
          └────────────────────────┘
```

### Component Breakdown

1. **Frontend (`client/`)**
   - **Framework**: React 18 with TypeScript and Vite
   - **Styling**: Tailwind CSS with custom Vedic temple theme (Temple Ivory, Deep Maroon, Gold, Saffron)
   - **Routing**: React Router v6 with public and admin route guards
   - **State**: React Context (`AuthContext`) + localized query management
   - **Icons**: Lucide React
   - **Pass Generation**: Dynamic SVG/Canvas QR rendering for devotee check-in

2. **Backend (`server/`)**
   - **Runtime**: Node.js with TypeScript (`tsx` in dev, `tsc` for production)
   - **Framework**: Express 4 with modular route design
   - **Database Driver**: Mongoose ODM with connection pooling and retry strategies
   - **Security**: Helmet, CORS, Express Rate Limit, bcryptjs password hashing, JWT Bearer tokens
   - **Transactions**: Multi-document MongoDB sessions for race-free slot reservations

3. **Database Architecture**
   - Document-oriented collections with targeted compound indexes
   - Explicit `isVerified: false` flags on all unconfirmed temple data
   - Soft unpublishing on critical records to ensure relational integrity
