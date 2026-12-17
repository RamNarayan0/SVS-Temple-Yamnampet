import QRCode from 'qrcode';
import { config } from '../config/env.js';

/**
 * Generate a QR code data URL for a booking verification token
 * QR encodes only a verification URL - no PII exposed
 */
export async function generateQrCode(qrToken: string): Promise<string> {
  const verifyUrl = `${config.frontend.url}/verify/${qrToken}`;
  const qrDataUrl = await QRCode.toDataURL(verifyUrl, {
    width: 300,
    margin: 2,
    color: {
      dark: '#800000',
      light: '#FFFDF9',
    },
    errorCorrectionLevel: 'M',
  });
  return qrDataUrl;
}