// Starts GitHub sign-in for the contribution forms (0086).
import { newState, notSetUp, safeReturn, settings, STATE } from './_session.js';

export function GET(request) {
  const config = settings();
  if (!config) return notSetUp();
  const url = new URL(request.url);
  const state = newState();
  const authorize = new URL('https://github.com/login/oauth/authorize');
  authorize.searchParams.set('client_id', config.clientId);
  authorize.searchParams.set('redirect_uri', `${url.origin}/api/callback`);
  authorize.searchParams.set('state', state);
  authorize.searchParams.set('allow_signup', 'true');
  const back = encodeURIComponent(safeReturn(url.searchParams.get('return')));
  return new Response(null, { status: 302, headers: { location: authorize.toString(), 'set-cookie': `${STATE}=${state}~${back}; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=600` } });
}
