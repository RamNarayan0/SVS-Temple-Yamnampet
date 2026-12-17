# Verification Needed Audit

## Sri Venkateswara Swamy Temple, Yamnampet

All data items seeded in development or represented as demo samples are tagged with `isVerified: false`. The temple administration must verify and supply official data before public launch.

| Category | Item | Current Demo Value | Status | Verification Required |
|---|---|---|---|---|
| **Temple Info** | Official Name | Sri Venkateswara Swamy Temple | Unverified | Confirm exact registered trust / temple name |
| **Temple Info** | Address | Yamnampet Village, Ghatkesar Mandal | Unverified | Exact street, survey number, pincode |
| **Temple Info** | Phone / Email | `+91 40 1234 5678` / `info@...` | Unverified | Official contact phone and public email |
| **Temple Info** | GPS Coordinates | `17.4589, 78.6723` | Approximate | Exact pin at main entrance / parking |
| **Timings** | Daily Temple Hours | 05:30 AM – 12:00 PM & 04:00 PM – 08:30 PM | Demo | Confirm morning and evening darshan slots |
| **Sevas** | Seva Offerings | Suprabhatham, Archana, Abhishekam, Kalyanotsavam | Demo | Official list of active sevas |
| **Sevas** | Ticket Tariffs | ₹0, ₹50, ₹200, ₹500 | Demo | Exact prices approved by endowment board / trust |
| **Sevas** | Slot Capacities | 20 - 50 persons per slot | Demo | Maximum allowed devotees per batch |
| **Dress Code** | Rules | Traditional Indian attire | Demo | Official guidelines on attire, electronics, footwear |
| **Festivals** | Annual Brahmotsavams | October dates (tentative) | Demo | Confirm Telugu calendar (Panchangam) dates |
| **Bank / UPI** | Donation Accounts | Manual placeholder | Unverified | Merchant UPI VPA, Bank Name, IFSC, 80G Tax Exemption status |
| **Media** | Imagery & Gopuram Photos| Placeholder stock photos | Representative | Replace with authentic photos of Yamnampet temple |

### Action Protocol for Temple Admin
1. Login to `/admin` using administrative credentials.
2. Navigate to **Settings** and update verified contact details, address, and coordinates.
3. Review each **Seva** under Seva Management, updating accurate descriptions, reporting locations, and pricing.
4. Toggle `isVerified: true` once confirmed by temple authorities.
