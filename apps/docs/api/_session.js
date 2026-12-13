// GitHub sign-in for the contribution forms (0011, 0086). The session is a
// signed cookie holding the contributor's GitHub login, so the functions keep
// no store. Sign-in asks for no scopes: it only learns who the person is.
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { Buffer } from 'node:buffer';
import process from 'node:process';

export const SESSION = 'squilp_session';
export const STATE = 'squilp_oauth_state';
const HOURS = 8;

// The settings the functions need, or null when any is missing.
export function settings(env = process.env) {
  const keys = { clientId: env.GITHUB_CLIENT_ID, clientSecret: env.GITHUB_CLIENT_SECRET, secret: env.CONTRIBUTE_SESSION_SECRET, token: env.CONTRIBUTE_GITHUB_TOKEN };
  if (Object.values(keys).some((value) => !value)) return null;
  return { ...keys, repo: env.CONTRIBUTE_REPO || 'StillXP/squilp', project: env.CONTRIBUTE_PROJECT_ID || null };
}

export const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...headers } });

export const notSetUp = () => json({ error: 'Contributions are not set up yet. Open an issue on GitHub instead.' }, 503);

const sign = (value, secret) => createHmac('sha256', secret).update(value).digest('base64url');

export function sessionCookie(login, secret, now = Date.now()) {
  const value = Buffer.from(JSON.stringify({ login, exp: now + HOURS * 3600_000 })).toString('base64url');
  return `${SESSION}=${value}.${sign(value, secret)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${HOURS * 3600}`;
}

export function cookies(request) {
  return Object.fromEntries((request.headers.get('cookie') ?? '').split(';').map((part) => part.trim().split('=')).filter(([name, value]) => name && value).map(([name, ...rest]) => [name, rest.join('=')]));
}

// The signed-in GitHub login, or null.
export function readSession(request, secret, now = Date.now()) {
  const raw = cookies(request)[SESSION];
  if (!raw) return null;
  const [value, signature] = raw.split('.');
  if (!value || !signature) return null;
  const expected = Buffer.from(sign(value, secret));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const { login, exp } = JSON.parse(Buffer.from(value, 'base64url').toString());
    return typeof login === 'string' && exp > now ? login : null;
  } catch {
    return null;
  }
}

export const newState = () => randomBytes(24).toString('base64url');

// Only a path on this site, so sign-in cannot send people elsewhere.
export const safeReturn = (path) => (typeof path === 'string' && /^\/(?!\/)[\w\-/]*$/.test(path) ? path : '/contribute/propose/');
