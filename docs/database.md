# MongoDB Database Schema & Design

## Overview
The application uses **MongoDB** as its primary persistent database with **Mongoose ODM**. It is designed for zero race conditions, high availability, and schema evolution.

## Collections & Indexes

### 1. `users`
- **Fields**: `_id`, `name`, `email`, `phone`, `passwordHash`, `role`, `city`, `isVerified`, `createdAt`, `updatedAt`
- **Roles**: `USER`, `TEMPLE_ADMIN`, `BOOKING_MANAGER`, `CONTENT_EDITOR`, `FINANCE_VIEWER`, `GALLERY_MANAGER`, `STAFF_VERIFIER`, `SUPER_ADMIN`
- **Indexes**:
  - `{ email: 1 }` (unique)
  - `{ phone: 1 }`

### 2. `sevas`
- **Fields**: `_id`, `name`, `teluguName`, `slug`, `description`, `category`, `duration`, `price`, `capacity`, `availableDays`, `reportingTime`, `instructions`, `isBookable`, `isFeatured`, `isPublished`, `isVerified`, `displayOrder`
- **Indexes**:
  - `{ slug: 1 }` (unique)
  - `{ isPublished: 1 }`
  - `{ category: 1, isPublished: 1 }`
  - `{ isFeatured: 1, isPublished: 1 }`

### 3. `sevaSlots`
- **Fields**: `_id`, `sevaId`, `date`, `startTime`, `endTime`, `capacity`, `bookedCount`, `status`, `createdAt`, `updatedAt`
- **Indexes**:
  - `{ sevaId: 1, date: 1 }` (compound)
  - `{ date: 1, status: 1 }`

### 4. `bookings`
- **Fields**: `_id`, `bookingId`, `userId`, `sevaId`, `slotId`, `bookingDate`, `devotees`, `totalAmount`, `paymentStatus`, `bookingStatus`, `qrToken`, `checkInStatus`, `devoteeName`, `devoteePhone`, `devoteeEmail`, `notes`
- **Status Lifecycle**: `HOLD` ➔ `PENDING_PAYMENT` ➔ `CONFIRMED` ➔ `COMPLETED` / `CANCELLED` / `EXPIRED`
- **Indexes**:
  - `{ bookingId: 1 }` (unique)
  - `{ userId: 1 }`
  - `{ slotId: 1 }`
  - `{ qrToken: 1 }` (unique)
  - `{ bookingStatus: 1, bookingDate: 1 }`

### 5. `payments`
- **Fields**: `_id`, `bookingId`, `donationId`, `provider`, `orderId`, `paymentId`, `amount`, `currency`, `status`, `signatureVerified`
- **Indexes**:
  - `{ bookingId: 1 }`
  - `{ paymentId: 1 }`

### 6. `festivals`
- **Fields**: `_id`, `name`, `teluguName`, `slug`, `description`, `startDate`, `endDate`, `schedule`, `relatedSevas`, `status`, `isPublished`, `isVerified`
- **Indexes**:
  - `{ slug: 1 }` (unique)
  - `{ startDate: 1, endDate: 1 }`

### 7. `announcements`
- **Fields**: `_id`, `title`, `titleTe`, `description`, `type`, `priority`, `startDate`, `endDate`, `isPinned`, `isPublished`, `isEmergency`
- **Indexes**:
  - `{ isPublished: 1 }`
  - `{ startDate: 1, endDate: 1 }`

### 8. `schedules`
- **Fields**: `_id`, `title`, `titleTe`, `type` (NORMAL, SPECIAL, FESTIVAL, TEMPORARY_OVERRIDE), `dayOfWeek`, `date`, `startTime`, `endTime`, `isActive`, `displayOrder`, `reason`
- **Indexes**:
  - `{ dayOfWeek: 1, isActive: 1 }`
  - `{ date: 1, type: 1 }`

### 9. `donations` & `donationCategories`
- **Fields**: `_id`, `donorId`, `categoryId`, `amount`, `donorName`, `donorPhone`, `donorEmail`, `paymentStatus`, `receiptNumber`
- **Indexes**:
  - `{ receiptNumber: 1 }` (unique)

### 10. `galleryAlbums` & `galleryImages`
- **Fields**: `_id`, `albumId`, `imageUrl`, `thumbnailUrl`, `caption`, `altText`, `displayOrder`

### 11. `templeSettings`
- **Fields**: `_id`, `templeName`, `locationName`, `phone`, `email`, `address`, `latitude`, `longitude`, `openingTime`, `closingTime`, `socialLinks`, `isVerified`

### 12. `auditLogs`
- **Fields**: `_id`, `adminId`, `action`, `targetType`, `targetId`, `metadata`, `createdAt`
- **Indexes**:
  - `{ adminId: 1 }`
  - `{ createdAt: -1 }`

## Atomic Concurrency Guarantee
Booking reservations execute inside a MongoDB transaction with atomic capacity checks:
```typescript
const updatedSlot = await SevaSlot.findOneAndUpdate(
  {
    _id: input.slotId,
    sevaId: input.sevaId,
    date: input.date,
    status: { $ne: 'CLOSED' },
    $expr: { $lte: [{ $add: ['$bookedCount', input.numDevotees] }, '$capacity'] },
  },
  { $inc: { bookedCount: input.numDevotees } },
  { new: true, session }
);
```
If two devotees attempt to book the final position simultaneously, only one match condition succeeds at the database engine level.
