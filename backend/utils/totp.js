import crypto from 'crypto';
import QRCode from 'qrcode';

// Base32 Alphabet
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

// Generate random Base32 Secret
export const generateBase32Secret = (length = 20) => {
    const randomBytes = crypto.randomBytes(length);
    let secret = '';
    for (let i = 0; i < length; i++) {
        secret += ALPHABET[randomBytes[i] % ALPHABET.length];
    }
    return secret;
};

// Decode Base32 string to Buffer
const base32ToBuffer = (base32Str) => {
    const cleanStr = base32Str.toUpperCase().replace(/=/g, '');
    let bits = '';
    for (let i = 0; i < cleanStr.length; i++) {
        const val = ALPHABET.indexOf(cleanStr[i]);
        if (val === -1) continue;
        bits += val.toString(2).padStart(5, '0');
    }
    const bytes = [];
    for (let i = 0; i + 8 <= bits.length; i += 8) {
        bytes.push(parseInt(bits.substr(i, 8), 2));
    }
    return Buffer.from(bytes);
};

// Generate TOTP 6-digit code for a given timestamp
export const generateTOTP = (base32Secret, timeStepWindow = 0) => {
    const timeStep = 30; // 30 seconds interval
    const epoch = Math.floor(Date.now() / 1000 / timeStep) + timeStepWindow;
    
    const buffer = Buffer.alloc(8);
    buffer.writeBigInt64BE(BigInt(epoch), 0);

    const secretBuffer = base32ToBuffer(base32Secret);
    const hmac = crypto.createHmac('sha1', secretBuffer).update(buffer).digest();

    const offset = hmac[hmac.length - 1] & 0xf;
    const code = (
        ((hmac[offset] & 0x7f) << 24) |
        ((hmac[offset + 1] & 0xff) << 16) |
        ((hmac[offset + 2] & 0xff) << 8) |
        (hmac[offset + 3] & 0xff)
    ) % 1000000;

    return code.toString().padStart(6, '0');
};

// Verify 6-digit TOTP token (allows ±1 window for time drift)
export const verifyTOTP = (base32Secret, inputToken) => {
    if (!base32Secret || !inputToken) return false;
    const cleanToken = inputToken.toString().trim();

    for (let window = -1; window <= 1; window++) {
        const expectedToken = generateTOTP(base32Secret, window);
        if (crypto.timingSafeEqual(Buffer.from(cleanToken), Buffer.from(expectedToken))) {
            return true;
        }
    }
    return false;
};

// Generate QR Code Data URL for Authenticator apps
export const generateQRCodeDataUrl = async (userEmail, base32Secret, issuer = 'FullStack Academy') => {
    const otpauthUrl = `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(userEmail)}?secret=${base32Secret}&issuer=${encodeURIComponent(issuer)}`;
    return await QRCode.toDataURL(otpauthUrl);
};
