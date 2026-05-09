import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_LEN = 12;   // GCM recommended IV size
const TAG_LEN = 16;

function getKey(): Buffer {
  const hex = process.env.ENCRYPTION_KEY;
  if (!hex || hex.length !== 64) {
    throw new Error('ENCRYPTION_KEY must be a 64-character hex string (32 bytes)');
  }
  return Buffer.from(hex, 'hex');
}

/**
 * Encrypt plaintext with AES-256-GCM.
 * Output format: <iv_hex>:<ciphertext_hex>:<tag_hex>
 */
export function encrypt(plaintext: string): string {
  const key = getKey();
  const iv = crypto.randomBytes(IV_LEN);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();

  return `${iv.toString('hex')}:${encrypted.toString('hex')}:${tag.toString('hex')}`;
}

/**
 * Decrypt ciphertext produced by encrypt().
 */
export function decrypt(ciphertext: string): string {
  const key = getKey();
  const parts = ciphertext.split(':');
  if (parts.length !== 3) throw new Error('Invalid ciphertext format');

  const [ivHex, encHex, tagHex] = parts;
  const iv = Buffer.from(ivHex, 'hex');
  const encryptedData = Buffer.from(encHex, 'hex');
  const tag = Buffer.from(tagHex, 'hex');

  if (tag.length !== TAG_LEN) throw new Error('Invalid auth tag length');

  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(tag);

  return decipher.update(encryptedData).toString('utf8') + decipher.final('utf8');
}

/** Generate a random alphanumeric redeem code (16 chars) */
export function generateRedeemCode(): string {
  return crypto.randomBytes(12).toString('base64url').slice(0, 16).toUpperCase();
}
