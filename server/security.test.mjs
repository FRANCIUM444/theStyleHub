import assert from 'node:assert/strict';
import http from 'node:http';

process.env.NODE_ENV = 'test';
const { createApp } = await import('./index.mjs');

function startTestServer(options) {
  return new Promise((resolve) => {
    const app = createApp(options);
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, app, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

function extractCookies(setCookieHeaders = []) {
  const jar = {};
  for (const raw of setCookieHeaders) {
    const first = raw.split(';')[0];
    const idx = first.indexOf('=');
    if (idx > 0) {
      jar[first.slice(0, idx).trim()] = first.slice(idx + 1).trim();
    }
  }
  return jar;
}

function serializeJar(jar) {
  return Object.entries(jar)
    .map(([k, v]) => `${k}=${v}`)
    .join('; ');
}

async function runTests() {
  const { server, app, baseUrl } = await startTestServer({
    generalMaxRequests: 200,
    sensitiveMaxRequests: 50,
  });

  try {
    // 1. Security HTTP Headers check
    {
      const res = await fetch(`${baseUrl}/api/health`);
      assert.equal(res.status, 200);
      assert.equal(res.headers.get('x-frame-options'), 'DENY');
      assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
      assert.ok(res.headers.get('content-security-policy'), 'CSP header must be present');
      assert.equal(res.headers.get('x-powered-by'), null, 'X-Powered-By must be disabled');
      console.log('✓ Test 1: Security HTTP headers (CSP, X-Frame-Options, nosniff, no X-Powered-By)');
    }

    // 2. CSRF protection check (POST without token must fail 403)
    const cookieJar = {};
    let csrfToken = '';
    {
      const failRes = await fetch(`${baseUrl}/api/newsletter`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'client@example.com' }),
      });
      assert.equal(failRes.status, 403, 'POST without CSRF token must return 403');

      const tokenRes = await fetch(`${baseUrl}/api/csrf-token`);
      assert.equal(tokenRes.status, 200);
      const tokenBody = await tokenRes.json();
      csrfToken = tokenBody.csrfToken;
      Object.assign(cookieJar, extractCookies(tokenRes.headers.getSetCookie()));
      assert.ok(cookieJar.tsh_csrf, 'CSRF cookie must be set');
      assert.ok(csrfToken.includes('.'), 'Signed CSRF token must be returned');

      const okRes = await fetch(`${baseUrl}/api/newsletter`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: serializeJar(cookieJar),
          'X-CSRF-Token': csrfToken,
        },
        body: JSON.stringify({ email: 'client@example.com' }),
      });
      assert.equal(okRes.status, 201, 'Valid CSRF token should allow POST');
      console.log('✓ Test 2: CSRF synchronizer protection enforced');
    }

    // 3. XSS & SQL Injection rejection
    {
      const xssRes = await fetch(`${baseUrl}/api/products/search?q=${encodeURIComponent('<script>alert(1)</script>')}`);
      assert.equal(xssRes.status, 400, 'XSS query must be rejected');

      const sqliRes = await fetch(`${baseUrl}/api/products/search?q=${encodeURIComponent("' OR 1=1 --")}`);
      assert.equal(sqliRes.status, 400, 'SQL injection query must be rejected');

      const xssPost = await fetch(`${baseUrl}/api/checkout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: serializeJar(cookieJar),
          'X-CSRF-Token': csrfToken,
        },
        body: JSON.stringify({
          fullName: '<img src=x onerror=alert(1)>',
          city: 'Mumbai',
          items: [{ productId: 'oversized-blazer', colorName: 'Obsidian Charcoal', size: 'M', quantity: 1 }],
        }),
      });
      assert.equal(xssPost.status, 400, 'XSS payload in checkout name must be rejected');
      console.log('✓ Test 3: XSS and SQL Injection payloads rejected');
    }

    // 4. Authentication, scrypt password hashing, HttpOnly cookie, and access control
    {
      const unauthMe = await fetch(`${baseUrl}/api/auth/me`);
      assert.equal(unauthMe.status, 401, 'Unauthenticated /api/auth/me must return 401');

      const weakPass = await fetch(`${baseUrl}/api/auth/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: serializeJar(cookieJar),
          'X-CSRF-Token': csrfToken,
        },
        body: JSON.stringify({
          fullName: 'Aarav Mehta',
          email: 'aarav@thestylehub.in',
          password: 'weak',
        }),
      });
      assert.equal(weakPass.status, 400, 'Weak password must be rejected');

      const signupRes = await fetch(`${baseUrl}/api/auth/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: serializeJar(cookieJar),
          'X-CSRF-Token': csrfToken,
        },
        body: JSON.stringify({
          fullName: 'Aarav Mehta',
          email: 'aarav@thestylehub.in',
          password: 'Luxury@2026!Strong',
        }),
      });
      assert.equal(signupRes.status, 201);
      const setCookies = signupRes.headers.getSetCookie();
      assert.ok(
        setCookies.some((c) => c.includes('tsh_session=') && c.includes('HttpOnly') && c.includes('SameSite=Strict')),
        'Session cookie must be HttpOnly and SameSite=Strict'
      );
      Object.assign(cookieJar, extractCookies(setCookies));

      const storedUser = app.locals._testStore.usersByEmail.get('aarav@thestylehub.in');
      assert.ok(storedUser.passwordHash.includes(':'), 'Password must be stored as salted scrypt hash');
      assert.notEqual(storedUser.passwordHash, 'Luxury@2026!Strong');

      const meRes = await fetch(`${baseUrl}/api/auth/me`, {
        headers: { Cookie: serializeJar(cookieJar) },
      });
      assert.equal(meRes.status, 200);
      const meBody = await meRes.json();
      assert.equal(meBody.user.email, 'aarav@thestylehub.in');
      assert.equal(meBody.user.passwordHash, undefined, 'Password hash must never leak');

      // Wrong password must return generic error
      const badLogin = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: serializeJar(cookieJar),
          'X-CSRF-Token': csrfToken,
        },
        body: JSON.stringify({
          email: 'aarav@thestylehub.in',
          password: 'WrongPassword1!',
        }),
      });
      assert.equal(badLogin.status, 401);
      const badBody = await badLogin.json();
      assert.equal(badBody.error, 'Invalid email or password.');
      console.log('✓ Test 4: Password policy, scrypt hashing, HttpOnly SameSite=Strict session & auth control verified');
    }

    // 5. Server-side price authority & Raw Card / CVV rejection
    {
      const rawCardRes = await fetch(`${baseUrl}/api/checkout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: serializeJar(cookieJar),
          'X-CSRF-Token': csrfToken,
        },
        body: JSON.stringify({
          fullName: 'Aarav Mehta',
          city: 'Mumbai',
          cvv: '123',
          items: [{ productId: 'oversized-blazer', colorName: 'Obsidian Charcoal', size: 'M', quantity: 1 }],
        }),
      });
      assert.equal(rawCardRes.status, 400, 'Raw CVV/card fields must be rejected');

      // Client tries passing manipulated unitPriceINR: 1 — server must compute canonical 28500 * 2 = 57000
      const checkoutRes = await fetch(`${baseUrl}/api/checkout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: serializeJar(cookieJar),
          'X-CSRF-Token': csrfToken,
        },
        body: JSON.stringify({
          fullName: 'Aarav Mehta',
          city: 'Mumbai',
          unitPriceINR: 1,
          items: [{ productId: 'oversized-blazer', colorName: 'Obsidian Charcoal', size: 'M', quantity: 2 }],
        }),
      });
      assert.equal(checkoutRes.status, 201);
      const checkoutBody = await checkoutRes.json();
      assert.equal(checkoutBody.subtotalINR, 57000, 'Server must enforce canonical catalog pricing');
      console.log('✓ Test 5: Authoritative server pricing & raw card/CVV rejection verified');
    }

    // 6. Rate limiting enforcement
    {
      const rl = await startTestServer({ generalMaxRequests: 100, sensitiveMaxRequests: 3 });
      try {
        const tok = await fetch(`${rl.baseUrl}/api/csrf-token`);
        const { csrfToken: rlCsrf } = await tok.json();
        const rlJar = extractCookies(tok.headers.getSetCookie());

        for (let i = 0; i < 3; i++) {
          await fetch(`${rl.baseUrl}/api/newsletter`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Cookie: serializeJar(rlJar),
              'X-CSRF-Token': rlCsrf,
            },
            body: JSON.stringify({ email: `u${i}@example.com` }),
          });
        }
        const blocked = await fetch(`${rl.baseUrl}/api/newsletter`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Cookie: serializeJar(rlJar),
            'X-CSRF-Token': rlCsrf,
          },
          body: JSON.stringify({ email: 'u4@example.com' }),
        });
        assert.equal(blocked.status, 429, 'Rate limiter must block excessive requests with 429');
        console.log('✓ Test 6: API rate limiting (429) verified');
      } finally {
        rl.server.close();
      }
    }

    console.log('\nAll 6 security test suites passed.');
  } finally {
    server.close();
  }
}

runTests().catch((err) => {
  console.error('Security test failed:', err);
  process.exit(1);
});
