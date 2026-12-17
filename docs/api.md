# REST API Reference

## Sri Venkateswara Swamy Temple, Yamnampet — API Specification

Base URL: `http://localhost:5000/api` (Local) / `/api` (Production)

### Health Check
- `GET /health` — Returns system uptime, memory usage, and MongoDB connectivity status.

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Register a new devotee account.
- `POST /api/auth/login` — Authenticate and receive JWT access and refresh tokens.
- `POST /api/auth/refresh` — Exchange refresh token for a new access token.
- `GET /api/auth/me` — Retrieve current authenticated profile (Bearer token required).
- `PUT /api/auth/profile` — Update devotee contact info and city.

### Sevas (`/api/sevas`)
- `GET /api/sevas` — List published sevas (Supports `category`, `featured`, `search`, `page`, `limit`).
- `GET /api/sevas/:slug` — Retrieve seva details by slug or ID.
- `GET /api/sevas/:id/availability` — Get aggregated date availability calendar.
- `GET /api/sevas/:id/slots?date=YYYY-MM-DD` — Get specific time slots and remaining capacities.

### Bookings (`/api/bookings`)
- `POST /api/bookings` — Create a slot booking with atomic capacity reservation.
- `GET /api/bookings/my` — List all bookings for authenticated user.
- `GET /api/bookings/:id` — Get booking confirmation details and QR code pass.
- `POST /api/bookings/:id/cancel` — Cancel booking and release slot capacity.
- `POST /api/bookings/verify-qr` — Staff check-in endpoint using QR token.

### Temple Schedule (`/api/schedule`)
- `GET /api/schedule/today` — Get today's daily schedule (automatically includes temporary overrides if active).
- `GET /api/schedule/week` — Get weekly schedule grouped by day of week (0-6).
- `GET /api/schedule` — List all active schedules.

### Festivals (`/api/festivals`)
- `GET /api/festivals` — List all upcoming and ongoing temple festivals.
- `GET /api/festivals/:slug` — Get festival details, detailed programme schedule, and related sevas.

### Announcements (`/api/announcements`)
- `GET /api/announcements` — List active notifications and temple notices.
- `GET /api/announcements/emergency` — Get high-priority alert or emergency banner.

### Donations (`/api/donations`)
- `GET /api/donations/categories` — List active donation causes (Annadanam, Maintenance, Goshala, etc.).
- `POST /api/donations` — Submit donation and generate formal receipt number.
- `GET /api/donations/receipt/:number` — Retrieve donation receipt by receipt number.

### Gallery (`/api/gallery`)
- `GET /api/gallery/albums` — List published photo albums with cover photos and item counts.
- `GET /api/gallery/albums/:slug` — Get album details with all contained images.
- `GET /api/gallery/images` — Paginated list of images across albums.

### FAQs & Contact (`/api/faqs`, `/api/contact`)
- `GET /api/faqs` — List searchable FAQs by category (General, Booking, Darshan, Visit, Donation).
- `POST /api/contact` — Submit devotee inquiries or feedback.

### Admin Portal (`/api/admin`)
*(Requires role with admin permissions)*
- `GET /api/admin/dashboard` — Overview statistics and recent booking stream.
- `GET / POST / PUT / DELETE /api/admin/sevas` — Full Seva catalog management.
- `POST /api/admin/sevas/:id/slots/generate` — Bulk generate slots for date ranges.
- `GET / PATCH /api/admin/bookings` — Search, filter, and modify devotee booking statuses.
- `GET / POST / PUT / DELETE /api/admin/schedules` — Manage temple daily timings and overrides.
- `GET / POST / PUT / DELETE /api/admin/festivals` — Manage festivals and festival timelines.
- `GET / POST / PUT / DELETE /api/admin/announcements` — Manage announcements and emergency alerts.
- `GET / PATCH /api/admin/messages` — Review and respond to contact submissions.
- `GET /api/admin/donations` — Audit devotee donation records.
- `GET / PUT /api/admin/settings` — Update global temple metadata, address, contact, and coords.
- `GET /api/admin/audit-logs` — Review complete history of administrative changes.
- `GET /api/admin/reports/bookings-csv` — Download CSV export of bookings.
