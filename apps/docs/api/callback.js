// Finishes GitHub sign-in: checks the state, learns the login and sets the
// session cookie (0086). The access token is used once and not kept.
import { cookies, notSetUp, safeReturn, sessionCookie, settings, STATE } from './_session.js';

export async function GET(request) {
  const config = settings();
  if (!config) return notSetUp();
  const url = new URL(request.url);
  const [state, back] = (cookies(request)[STATE] ?? '').split('~');
  if (!state || url.searchParams.get('state') !== state) return new Response('Sign-in expired. Go back and try again.', { status: 400 });
  const exchange = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { accept: 'application/json', 'content-type': 'application/json' },
    body: JSON.stringify({ client_id: config.clientId, client_secret: config.clientSecret, code: url.searchParams.get('code'), redirect_uri: `${url.origin}/api/callback` }),
  });
  const { access_token: token } = await exchange.json();
  if (!token) return new Response('GitHub did not sign you in. Go back and try again.', { status: 400 });
  const user = await fetch('https://api.github.com/user', { headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json', 'user-agent': 'squilp-contribute' } });
  const { login } = await user.json();
  if (!login) return new Response('GitHub did not say who you are. Go back and try again.', { status: 400 });
  const headers = new Headers({ location: safeReturn(decodeURIComponent(back ?? '')) });
  headers.append('set-cookie', sessionCookie(login, config.secret));
  headers.append('set-cookie', `${STATE}=; Path=/api; Max-Age=0`);
  return new Response(null, { status: 302, headers });
}
