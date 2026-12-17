import crypto from 'crypto';

/**
 * Generates human-readable booking IDs in format: SVYT-YYYY-XXXXXX
 * SVYT = Sri Venkateswara Yamnampet Temple
 */
export function generateBookingId(): string {
  const year = new Date().getFullYear();
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no ambiguous characters
  let code = '';
  const bytes = crypto.randomBytes(6);
  for (let i = 0; i < 6; i++) {
    code += chars[bytes[i] % chars.length];
  }
  return `SVYT-${year}-${code}`;
}

/**
 * Generate a secure QR verification token
 */
export function generateQrToken(): string {
  return crypto.randomBytes(32).toString('hex');
}