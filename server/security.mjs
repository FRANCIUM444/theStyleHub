import crypto from 'node:crypto';

const XSS_PATTERN =
  /(<\s*script\b|<\s*\/\s*script\b|javascript\s*:|vbscript\s*:|data\s*:\s*text\/html|on(?:load|error|click|mouseover|focus|submit)\s*=|<\s*iframe\b|<\s*svg\b[^>]*on)/i;

const SQLI_PATTERN =
  /(\bunion\b[\s\S]*\bselect\b|\bdrop\s+table\b|\bdelete\s+from\b|\binsert\s+into\b|'\s*or\s*['"]?1['"]?\s*=\s*['"]?1|--\s*$|\/\*[\s\S]*\*\/)/i;

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const RAW_PAYMENT_KEYS = new Set([
  'cardnumber',
  'card_number',
  'pan',
  'cvv',
  'cvc',
  'cvv2',
  'pin',
  'cardexpiry',
  'expiry',
  'exp_month',
  'exp_year',
]);

// Strip control characters and angle brackets for safe plain-text persistence
export function sanitizeText(value) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .trim();
}

export function isMaliciousInput(value) {
  if (typeof value !== 'string') return false;
  return XSS_PATTERN.test(value) || SQLI_PATTERN.test(value);
}

// Reject prototype pollution and any raw card/CVV data anywhere in payload
export function inspectPayloadSafety(node, depth = 0) {
  if (depth > 8 || node == null) return { safe: true };

  if (typeof node === 'string') {
    if (isMaliciousInput(node)) {
      return { safe: false, reason: 'Invalid characters or unsafe input detected.' };
    }
    const digitsOnly = node.replace(/[\s-]/g, '');
    if (/^\d{13,19}$/.test(digitsOnly)) {
      return {
        safe: false,
        reason: 'Raw payment card numbers must never be submitted directly.',
      };
    }
    return { safe: true };
  }

  if (Array.isArray(node)) {
    for (const item of node) {
      const res = inspectPayloadSafety(item, depth + 1);
      if (!res.safe) return res;
    }
    return { safe: true };
  }

  if (typeof node === 'object') {
    for (const key of Object.keys(node)) {
      if (FORBIDDEN_KEYS.has(key)) {
        return { safe: false, reason: 'Malformed request payload.' };
      }
      if (RAW_PAYMENT_KEYS.has(key.toLowerCase())) {
        return {
          safe: false,
          reason: 'Raw payment card or CVV data is not permitted.',
        };
      }
      const res = inspectPayloadSafety(node[key], depth + 1);
      if (!res.safe) return res;
    }
  }

  return { safe: true };
}

// Scrypt salted password hashing (Node built-in KDF)
export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  return `${salt}:${derived.toString('hex')}`;
}

export function verifyPassword(password, storedHash) {
  if (typeof storedHash !== 'string' || !storedHash.includes(':')) return false;
  const [salt, expectedHex] = storedHash.split(':');
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(derived, expectedBuf);
}

// HMAC-SHA256 signed token helpers for sessions & CSRF
export function signToken(payloadObj, secret) {
  const payloadB64 = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payloadB64).digest('base64url');
  return `${payloadB64}.${sig}`;
}

export function verifySignedToken(token, secret) {
  if (typeof token !== 'string' || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', secret).update(payloadB64).digest('base64url');
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (parsed.exp && Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function generateCsrfPair(secret) {
  const nonce = crypto.randomBytes(24).toString('hex');
  const sig = crypto.createHmac('sha256', secret).update(nonce).digest('hex');
  return { nonce, signedToken: `${nonce}.${sig}` };
}

export function verifyCsrfPair(cookieNonce, headerToken, secret) {
  if (typeof cookieNonce !== 'string' || typeof headerToken !== 'string') return false;
  if (!headerToken.includes('.')) return false;
  const [tokenNonce, tokenSig] = headerToken.split('.');
  if (!tokenNonce || !tokenSig) return false;

  const expectedSig = crypto.createHmac('sha256', secret).update(tokenNonce).digest('hex');
  const a = Buffer.from(cookieNonce, 'utf8');
  const b = Buffer.from(tokenNonce, 'utf8');
  const c = Buffer.from(tokenSig, 'utf8');
  const d = Buffer.from(expectedSig, 'utf8');

  if (a.length !== b.length || c.length !== d.length) return false;
  return crypto.timingSafeEqual(a, b) && crypto.timingSafeEqual(c, d);
}
