// Who is signed in, for the forms (0086).
import { json, readSession, settings } from './_session.js';

export function GET(request) {
  const config = settings();
  if (!config) return json({ setUp: false, login: null });
  return json({ setUp: true, login: readSession(request, config.secret) });
}
