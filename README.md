# THE STYLE HUB — Digital 3D Fashion Showroom

**"Wear Your Identity."**

A luxury editorial fashion e-commerce showroom built with **React**, **Vite**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **GSAP (`ScrollTrigger`)**, **Three.js / React Three Fiber**, and a hardened **Node.js / Express** security API.

## Features

- **3D Interactive Showroom**: Multi-model studio cyclorama with mouse-reactive 3D perspective, WebGL architectural rings, `TURN` model inspection, coordinated `"IN THIS LOOK"` hanger rack, and animated shopping bag drops.
- **The Rail**: Horizontal drag-scrollable steel garment rail with contoured wooden hangers and an inline `"take-it-down"` dossier view.
- **Editorial Collections**: New Arrivals, Men Collection, Women Collection, Best Sellers runway index, Brand Story, and Atelier Dispatch newsletter.
- **Full Shopping Controls**: Live search, Wishlist curation, Cart drawer, Express Buy Now, and Client Atelier Pass authentication.

## Security & Data Protection

- **HTTP Security Headers (`helmet`)**: Strict CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and production HSTS.
- **CSRF Protection**: Signed synchronizer token (`GET /api/csrf-token` + `HttpOnly; SameSite=Strict` cookie + `X-CSRF-Token` verification).
- **Authentication & Sessions**: Salted `crypto.scrypt` password hashing, timing-safe comparison, and `HttpOnly; SameSite=Strict` HMAC-signed session cookies.
- **Validation & Sanitization**: `zod` schema validation + XSS/SQLi/prototype-pollution filtering on frontend and backend.
- **Checkout Integrity**: Authoritative server-side catalog pricing and rejection of raw payment card or CVV data.
- **Rate Limiting**: Sliding-window rate limiting on general API, auth, newsletter, and checkout endpoints.

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env

# 3. Start the secure API server (port 4000)
npm run server

# 4. Start the Vite frontend dev server (port 5173)
npm run dev
```

## Verification & Scripts

```bash
npm run test:security   # Automated security test suite
npm run lint            # Oxlint checks
npm run build           # TypeScript check + Vite production bundle
```
