# Razorpay Payment Gateway Architecture

## Sri Venkateswara Swamy Temple, Yamnampet

### Overview
The digital portal integrates **Razorpay** as its official payment gateway for Seva bookings, Darshan bookings, and Temple E-Hundi donations. The entire lifecycle is server-controlled with cryptographic signature verification, webhook reconciliation, automatic hold expiration, and admin refund management.

---

### End-to-End Payment Flow

```
Devotee (Browser)           Node.js Express Server               MongoDB                    Razorpay Gateway
       │                              │                             │                              │
       │─── 1. Selects Seva/Slot ────►│                             │                              │
       │    & Devotee details         │── 2. Validates capacity ───►│                              │
       │                              │── 3. Creates PENDING_HOLD ─►│                              │
       │                              │                              │                             │
       │                              │── 4. Creates Order ───────────────────────────────────────►│
       │                              │◄── 5. Returns order_id ────────────────────────────────────│
       │◄── 6. Returns Checkout info ─│                              │                             │
       │    (keyId, orderId, paise)   │                             │                              │
       │                              │                             │                              │
       │─── 7. Opens Razorpay Modal ──────────────────────────────────────────────────────────────►│
       │    (Handles sensitive card / UPI / Netbanking)             │                              │
       │◄── 8. Payment Success (paymentId, signature) ─────────────────────────────────────────────│
       │                              │                             │                              │
       │─── 9. POST /verify ─────────►│                             │                              │
       │    (orderId, paymentId, sign)│── 10. Computes HMAC SHA256  │                              │
       │                              │── 11. Confirms Booking ────►│                              │
       │                              │       & Generates QR Pass   │                              │
       │◄── 12. Confirmed Pass/Receipt│                             │                              │
       │                              │                             │                              │
       │                              │◄── 13. Async Webhook (payment.captured) ───────────────────│
       │                              │── 14. Idempotent Reconcile ─►│                             │
```

---

### Key Architectural Safeguards

1. **Server-Side Price Calculation (Integer Paise Arithmetic)**:
   - Prices are never read from frontend client parameters. The backend calculates total amount strictly from the MongoDB `Seva` / `DonationCategory` model and converts to integer paise:
     $$\text{Amount in Paise} = \text{Price in Rupees} \times 100$$
     *(e.g., ₹200 becomes `20000` paise, avoiding floating-point rounding issues).*

2. **Configurable Payment Modes**:
   - Each Seva can be configured as:
     - `FREE`: Instantly confirmed with digital entrance pass without opening Razorpay.
     - `PAID`: Requires Razorpay checkout verification.
     - `DONATION`: Open offering amount.
     - `DISABLED`: Booking temporarily disabled.

3. **Temporary Booking Holds & Auto-Release**:
   - Upon initiating a paid booking, a temporary hold is placed on the slot capacity with a `holdExpiresAt` timestamp (default: 10 minutes).
   - An automated background worker checks every 60 seconds and releases expired holds back into the available pool.

4. **Cryptographic Signature Verification**:
   - Client-side callbacks submit `razorpay_order_id`, `razorpay_payment_id`, and `razorpay_signature` to `POST /api/payments/razorpay/verify`.
   - The backend verifies HMAC-SHA256:
     $$\text{Signature} = \text{HMAC-SHA256}(\text{order\_id} + "|" + \text{payment\_id},\, \text{RAZORPAY\_KEY\_SECRET})$$

5. **Asynchronous Webhook Resilience**:
   - Webhook endpoint: `POST /api/payments/razorpay/webhook`.
   - Validates `x-razorpay-signature` using `RAZORPAY_WEBHOOK_SECRET`.
   - **Browser Closure Scenario**: If a devotee pays in Razorpay and their device loses connection before redirecting back, the webhook captures the payment and transitions the booking from `PENDING_PAYMENT` to `CONFIRMED`.
   - **Idempotency**: Duplicate webhooks or duplicate verify calls never create extra bookings or adjust slot counts twice.

6. **Administrative Refunds & Audit Trail**:
   - Authorized administrators can issue refunds via `POST /api/payments/:id/refund`.
   - Calls Razorpay Refund API, sets payment status to `REFUNDED`, restores slot capacity, and records an immutable entry in `AuditLog`.

---

### Environment Variables

```env
# Razorpay Test Mode Credentials
RAZORPAY_KEY_ID=rzp_test_your_key_id_here
RAZORPAY_KEY_SECRET=your_razorpay_secret_here
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret_here
BOOKING_HOLD_MINUTES=10
```
