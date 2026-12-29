require('dotenv').config();
const crypto = require('crypto');

const ALGORITHM = 'aes-256-gcm';
if (!process.env.AES_SECRET_KEY) {
  throw new Error('Thiếu biến môi trường AES_SECRET_KEY trong .env');
}
const KEY = Buffer.from(process.env.AES_SECRET_KEY, 'hex');

function decryptAES(encryptedData, ivHex, authTagHex) {
  const decipher = crypto.createDecipheriv(ALGORITHM, KEY, Buffer.from(ivHex, 'hex'));
  decipher.setAuthTag(Buffer.from(authTagHex, 'hex'));
  let decrypted = decipher.update(encryptedData, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}

const sample = {
  encryptedData: '6084aee9362ecae8762d',
  iv: '63103f77bb01a1bcec5eb36c',
  authTag: '8578d2ce348f8b4c5685e9e0c6e77cba'
};

try {
  const plain = decryptAES(sample.encryptedData, sample.iv, sample.authTag);
  console.log('[OK] Giải mã hợp lệ:', plain);
} catch (err) {
  console.error('[FAIL] Giải mã lỗi:', err.message);
}

try {
  const tamperedTag =
    sample.authTag.slice(0, -2) + (sample.authTag.endsWith('00') ? 'ff' : '00');
  decryptAES(sample.encryptedData, sample.iv, tamperedTag);
  console.log('[UNEXPECTED] Dữ liệu bị sửa vẫn giải mã được');
} catch (err) {
  console.log('[OK] Phát hiện chỉnh sửa trái phép qua Authentication Tag:', err.message);
}