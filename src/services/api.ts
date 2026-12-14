import type { SizeOption } from '../types/fashion';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  tier: string;
}

let cachedCsrfToken: string | null = null;

async function getCsrfToken(): Promise<string> {
  if (cachedCsrfToken) return cachedCsrfToken;
  const res = await fetch('/api/csrf-token', { credentials: 'include' });
  if (!res.ok) throw new Error('Security token unavailable.');
  const data = (await res.json()) as { csrfToken: string };
  cachedCsrfToken = data.csrfToken;
  return data.csrfToken;
}

async function securePost<T>(path: string, body: unknown): Promise<T> {
  const csrfToken = await getCsrfToken();
  const res = await fetch(path, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRF-Token': csrfToken,
    },
    body: JSON.stringify(body),
  });

  // If CSRF cookie expired or rotated, refresh once automatically
  if (res.status === 403) {
    cachedCsrfToken = null;
    const freshToken = await getCsrfToken();
    const retry = await fetch(path, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-Token': freshToken,
      },
      body: JSON.stringify(body),
    });
    const retryData = await retry.json().catch(() => ({}));
    if (!retry.ok) {
      throw new Error((retryData as { error?: string }).error || 'Request could not be completed.');
    }
    return retryData as T;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || 'Request could not be completed.');
  }
  return data as T;
}

export async function fetchSessionUser(): Promise<AuthUser | null> {
  try {
    const res = await fetch('/api/auth/me', { credentials: 'include' });
    if (!res.ok) return null;
    const data = (await res.json()) as { user: AuthUser };
    return data.user;
  } catch {
    return null;
  }
}

export async function signupUser(payload: {
  fullName: string;
  email: string;
  password: string;
}): Promise<AuthUser> {
  const data = await securePost<{ user: AuthUser }>('/api/auth/signup', payload);
  return data.user;
}

export async function loginUser(payload: {
  email: string;
  password: string;
}): Promise<AuthUser> {
  const data = await securePost<{ user: AuthUser }>('/api/auth/login', payload);
  return data.user;
}

export async function logoutUser(): Promise<void> {
  await securePost<{ ok: boolean }>('/api/auth/logout', {});
}

export async function subscribeNewsletter(email: string): Promise<{ message: string }> {
  return securePost<{ message: string }>('/api/newsletter', { email });
}

export async function submitSecureCheckout(payload: {
  items: { productId: string; colorName: string; size: SizeOption; quantity: number }[];
  fullName: string;
  email?: string;
  city: string;
  paymentMethod: 'atelier_invoice' | 'upi_collect' | 'tokenized_gateway';
}): Promise<{
  orderRef: string;
  subtotalINR: number;
  itemsCount: number;
  recipient: string;
  city: string;
}> {
  return securePost('/api/checkout', payload);
}
