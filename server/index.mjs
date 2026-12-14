import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { CATALOG_MAP, SERVER_CATALOG } from './catalog.mjs';
import {
  generateCsrfPair,
  hashPassword,
  inspectPayloadSafety,
  isMaliciousInput,
  sanitizeText,
  signToken,
  verifyCsrfPair,
  verifyPassword,
  verifySignedToken,
} from './security.mjs';

const __filename = fileURLToPath(import.meta.url);

// Safe runtime secrets: prefer env vars, fallback to ephemeral random secrets (never static defaults)
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 32
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const CSRF_SECRET =
  process.env.CSRF_SECRET && process.env.CSRF_SECRET.length >= 32
    ? process.env.CSRF_SECRET
    : crypto.randomBytes(32).toString('hex');

const IS_PROD = process.env.NODE_ENV === 'production';
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || 'http://localhost:5173';

// Zod Input Schemas
const PasswordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters.')
  .max(72, 'Password must be at most 72 characters.')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter.')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter.')
  .regex(/\d/, 'Password must contain at least one number.')
  .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character.');

const SignupSchema = z.object({
  fullName: z.string().min(2).max(80),
  email: z.string().email().max(120),
  password: PasswordSchema,
});

const LoginSchema = z.object({
  email: z.string().email().max(120),
  password: z.string().min(1).max(72),
});

const NewsletterSchema = z.object({
  email: z.string().email('Please provide a valid email address.').max(120),
});

const CheckoutSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().min(2).max(60),
        colorName: z.string().min(1).max(60),
        size: z.enum(['XS', 'S', 'M', 'L', 'XL']),
        quantity: z.number().int().min(1).max(10),
      })
    )
    .min(1)
    .max(20),
  fullName: z.string().min(2).max(80),
  email: z.string().email().max(120).optional(),
  city: z.string().min(2).max(80),
  paymentMethod: z
    .enum(['atelier_invoice', 'upi_collect', 'tokenized_gateway'])
    .default('atelier_invoice'),
});

export function createApp(options = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Security HTTP Headers
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com'],
          imgSrc: ["'self'", 'data:', 'blob:'],
          connectSrc: ["'self'"],
          frameAncestors: ["'none'"],
          objectSrc: ["'none'"],
          baseUri: ["'self'"],
          formAction: ["'self'"],
        },
      },
      frameguard: { action: 'deny' },
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
      hsts: IS_PROD ? { maxAge: 31536000, includeSubDomains: true, preload: true } : false,
    })
  );

  // Strict CORS Policy
  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin && origin === ALLOWED_ORIGIN) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-CSRF-Token');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    }
    if (req.method === 'OPTIONS') {
      return res.sendStatus(204);
    }
    next();
  });

  app.use(cookieParser());
  app.use(express.json({ limit: '32kb' }));

  // In-memory stores (parameterized lookup only, never interpolated queries)
  const usersByEmail = new Map();
  const newsletterEmails = new Set();
  const ordersById = new Map();

  // Rate Limiters
  const generalLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: options.generalMaxRequests ?? 120,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests. Please try again shortly.' },
  });

  const sensitiveLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: options.sensitiveMaxRequests ?? 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many attempts. Please wait before trying again.' },
  });

  app.use('/api', generalLimiter);

  // Global payload inspection (XSS, SQLi, prototype pollution, raw card/CVV guard)
  app.use('/api', (req, res, next) => {
    for (const val of Object.values(req.query || {})) {
      if (typeof val === 'string' && isMaliciousInput(val)) {
        return res.status(400).json({ error: 'Invalid query input.' });
      }
    }
    if (req.body && typeof req.body === 'object') {
      const check = inspectPayloadSafety(req.body);
      if (!check.safe) {
        return res.status(400).json({ error: check.reason });
      }
    }
    next();
  });

  // CSRF Protection Middleware for state-changing endpoints
  const requireCsrf = (req, res, next) => {
    const cookieNonce = req.cookies?.tsh_csrf;
    const headerToken = req.get('X-CSRF-Token');
    if (!verifyCsrfPair(cookieNonce, headerToken, CSRF_SECRET)) {
      return res.status(403).json({ error: 'Security verification failed. Please refresh.' });
    }
    next();
  };

  // Session extractor
  const getSessionUser = (req) => {
    const token = req.cookies?.tsh_session;
    if (!token) return null;
    const payload = verifySignedToken(token, SESSION_SECRET);
    if (!payload?.email) return null;
    const user = usersByEmail.get(payload.email);
    if (!user) return null;
    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      tier: user.tier,
    };
  };

  const issueSessionCookie = (res, user) => {
    const token = signToken(
      {
        sub: user.id,
        email: user.email,
        exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
      },
      SESSION_SECRET
    );
    res.cookie('tsh_session', token, {
      httpOnly: true,
      sameSite: 'strict',
      secure: IS_PROD,
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/',
    });
  };

  // Routes
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'THE STYLE HUB API' });
  });

  app.get('/api/csrf-token', (_req, res) => {
    const { nonce, signedToken } = generateCsrfPair(CSRF_SECRET);
    res.cookie('tsh_csrf', nonce, {
      httpOnly: true,
      sameSite: 'strict',
      secure: IS_PROD,
      maxAge: 2 * 60 * 60 * 1000,
      path: '/',
    });
    res.json({ csrfToken: signedToken });
  });

  app.get('/api/products/search', (req, res) => {
    const rawQ = typeof req.query.q === 'string' ? req.query.q : '';
    const q = sanitizeText(rawQ).slice(0, 80).toLowerCase();
    const results = !q
      ? SERVER_CATALOG
      : SERVER_CATALOG.filter(
          (item) =>
            item.name.toLowerCase().includes(q) ||
            item.shortName.toLowerCase().includes(q) ||
            item.category.toLowerCase().includes(q) ||
            item.fabric.toLowerCase().includes(q) ||
            item.colors.some((c) => c.toLowerCase().includes(q))
        );
    res.json({ query: q, count: results.length, products: results });
  });

  app.post('/api/auth/signup', sensitiveLimiter, requireCsrf, (req, res) => {
    const parsed = SignupSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid registration details.',
      });
    }

    const email = sanitizeText(parsed.data.email).toLowerCase();
    const fullName = sanitizeText(parsed.data.fullName);

    if (usersByEmail.has(email)) {
      return res.status(409).json({
        error: 'Unable to complete registration with those details.',
      });
    }

    const user = {
      id: crypto.randomUUID(),
      fullName,
      email,
      passwordHash: hashPassword(parsed.data.password),
      tier: 'Atelier Private',
      createdAt: new Date().toISOString(),
    };

    usersByEmail.set(email, user);
    issueSessionCookie(res, user);

    return res.status(201).json({
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        tier: user.tier,
      },
    });
  });

  app.post('/api/auth/login', sensitiveLimiter, requireCsrf, (req, res) => {
    const parsed = LoginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Please provide a valid email and password.' });
    }

    const email = sanitizeText(parsed.data.email).toLowerCase();
    const user = usersByEmail.get(email);

    // Constant generic error message prevents account enumeration
    if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    issueSessionCookie(res, user);
    return res.json({
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        tier: user.tier,
      },
    });
  });

  app.post('/api/auth/logout', requireCsrf, (_req, res) => {
    res.clearCookie('tsh_session', { path: '/' });
    res.json({ ok: true });
  });

  app.get('/api/auth/me', (req, res) => {
    const user = getSessionUser(req);
    if (!user) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    return res.json({ user });
  });

  app.post('/api/newsletter', sensitiveLimiter, requireCsrf, (req, res) => {
    const parsed = NewsletterSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Please provide a valid email address.',
      });
    }

    const email = sanitizeText(parsed.data.email).toLowerCase();
    newsletterEmails.add(email);
    return res.status(201).json({
      subscribed: true,
      message: 'Welcome to The Style Hub Private List.',
    });
  });

  app.post('/api/checkout', sensitiveLimiter, requireCsrf, (req, res) => {
    const parsed = CheckoutSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid reservation request.',
      });
    }

    const fullName = sanitizeText(parsed.data.fullName);
    const city = sanitizeText(parsed.data.city);
    const email = parsed.data.email ? sanitizeText(parsed.data.email).toLowerCase() : undefined;

    if (fullName.length < 2 || city.length < 2) {
      return res.status(400).json({ error: 'Please provide a valid recipient name and city.' });
    }

    // Authoritative server-side price & variant lookup (blocks price tampering)
    let subtotalINR = 0;
    const verifiedItems = [];

    for (const line of parsed.data.items) {
      const product = CATALOG_MAP.get(line.productId);
      if (!product) {
        return res.status(400).json({ error: 'One or more selected garments were not found.' });
      }
      if (!product.colors.includes(line.colorName)) {
        return res.status(400).json({ error: 'Invalid garment color selection.' });
      }
      if (!product.sizes.includes(line.size)) {
        return res.status(400).json({ error: 'Invalid garment size selection.' });
      }

      const lineTotal = product.priceINR * line.quantity;
      subtotalINR += lineTotal;
      verifiedItems.push({
        productId: product.id,
        name: product.name,
        colorName: line.colorName,
        size: line.size,
        quantity: line.quantity,
        unitPriceINR: product.priceINR,
        lineTotalINR: lineTotal,
      });
    }

    const sessionUser = getSessionUser(req);
    const orderRef = `TSH-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    ordersById.set(orderRef, {
      orderRef,
      userId: sessionUser?.id ?? null,
      fullName,
      city,
      email: email ?? sessionUser?.email ?? null,
      paymentMethod: parsed.data.paymentMethod,
      items: verifiedItems,
      subtotalINR,
      createdAt: new Date().toISOString(),
    });

    return res.status(201).json({
      orderRef,
      subtotalINR,
      itemsCount: verifiedItems.reduce((s, i) => s + i.quantity, 0),
      recipient: fullName,
      city,
    });
  });

  // Expose minimal read-only inspection helper strictly for automated security tests
  if (process.env.NODE_ENV === 'test') {
    app.locals._testStore = { usersByEmail, ordersById, newsletterEmails };
  }

  // Safe 404 for unknown API routes
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Resource not found.' });
  });

  // In production, serve built Vite frontend with Helmet CSP & security headers
  const distDir = path.resolve(path.dirname(__filename), '..', 'dist');
  if (IS_PROD && fs.existsSync(distDir)) {
    app.use(express.static(distDir, { dotfiles: 'ignore' }));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.use((err, _req, res, _next) => {
    if (err?.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Malformed JSON request body.' });
    }
    if (err?.type === 'entity.too.large') {
      return res.status(413).json({ error: 'Request payload exceeds allowed size.' });
    }
    console.error('[TSH Security API Error]', err?.message || 'Unknown error');
    return res.status(500).json({ error: 'An unexpected error occurred.' });
  });

  return app;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const PORT = Number(process.env.PORT || 4000);
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`THE STYLE HUB secure API listening on http://localhost:${PORT}`);
  });
}
