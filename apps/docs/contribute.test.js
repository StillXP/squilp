// The contribution functions (0086): the issues the forms make, the session,
// and the function end to end with GitHub stood in for.
import assert from 'node:assert/strict';
import process from 'node:process';
import { afterEach, test } from 'node:test';
import { proposalIssue, requirements, submissionIssue } from './api/_contribute.js';
import { readSession, safeReturn, sessionCookie } from './api/_session.js';
import { POST } from './api/contribute.js';
import { GET as me } from './api/me.js';

const proposal = { form: 'proposal', name: 'Rating', kind: 'component', problem: 'No way to rate a match.', useCases: 'Fans rate matches.', existing: 'Checked Slider and Radio group.' };
const submission = { form: 'submission', proposal: '42', pullRequest: 'https://github.com/StillXP/squilp/pull/7', platforms: 'Web, iOS and Android.', screenReaderDate: '2026-12-13', requirements };

test('a proposal becomes an issue labelled proposal, naming who proposed it', () => {
  const { issue } = proposalIssue(proposal, 'octocat');
  assert.equal(issue.title, 'Proposal: Rating (component)');
  assert.deepEqual(issue.labels, ['proposal']);
  assert.match(issue.body, /^Proposed by @octocat/);
  assert.match(issue.body, /## Prior art\nNone given\./);
});

test('a proposal without its required fields, or of an unknown kind, is refused by field', () => {
  const { errors } = proposalIssue({ ...proposal, problem: ' ', kind: 'widget' }, 'octocat');
  assert.deepEqual(Object.keys(errors).sort(), ['kind', 'problem']);
});

test('a submission needs every requirement, a pull request in the repo and a dated screen reader test', () => {
  assert.ok(submissionIssue(submission, 'octocat', 'StillXP/squilp').issue);
  const { errors } = submissionIssue({ ...submission, pullRequest: 'https://github.com/other/repo/pull/7', screenReaderDate: 'today', requirements: requirements.slice(1) }, 'octocat', 'StillXP/squilp');
  assert.deepEqual(Object.keys(errors).sort(), ['pullRequest', 'requirements', 'screenReaderDate']);
});

test('the session cookie is signed and expires', () => {
  const cookie = sessionCookie('octocat', 'secret', 0).split(';')[0];
  const request = (value) => new Request('https://squilp.test/', { headers: { cookie: value } });
  assert.equal(readSession(request(cookie), 'secret', 1000), 'octocat');
  assert.equal(readSession(request(cookie), 'other', 1000), null);
  assert.equal(readSession(request(cookie), 'secret', 9 * 3600_000), null);
  assert.equal(readSession(request(cookie.replace(/\.[^.]+$/, '.forged')), 'secret', 1000), null);
});

test('sign-in only returns to a path on this site', () => {
  assert.equal(safeReturn('/contribute/submit/'), '/contribute/submit/');
  assert.equal(safeReturn('//evil.example'), '/contribute/propose/');
  assert.equal(safeReturn('https://evil.example'), '/contribute/propose/');
});

const keys = { GITHUB_CLIENT_ID: 'id', GITHUB_CLIENT_SECRET: 'client', CONTRIBUTE_SESSION_SECRET: 'secret', CONTRIBUTE_GITHUB_TOKEN: 'token' };
const realFetch = globalThis.fetch;
afterEach(() => {
  for (const name of [...Object.keys(keys), 'CONTRIBUTE_PROJECT_ID']) delete process.env[name];
  globalThis.fetch = realFetch;
});

const post = (body, headers = {}) => new Request('https://squilp.test/api/contribute', { method: 'POST', headers: { origin: 'https://squilp.test', 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) });

test('without keys, the forms say they are not set up', async () => {
  assert.equal((await POST(post(proposal))).status, 503);
  assert.deepEqual(await (await me(new Request('https://squilp.test/api/me'))).json(), { setUp: false, login: null });
});

test('with keys, a signed-in proposal from this site creates an issue and adds it to the board', async () => {
  Object.assign(process.env, keys, { CONTRIBUTE_PROJECT_ID: 'PVT_1' });
  const calls = [];
  globalThis.fetch = async (url, init) => {
    calls.push({ url, body: JSON.parse(init.body) });
    return new Response(JSON.stringify(url.endsWith('/issues') ? { number: 9, html_url: 'https://github.com/StillXP/squilp/issues/9', node_id: 'I_9' } : {}), { status: url.endsWith('/issues') ? 201 : 200 });
  };
  const cookie = sessionCookie('octocat', 'secret').split(';')[0];
  const response = await POST(post(proposal, { cookie }));
  assert.equal(response.status, 201);
  assert.deepEqual(await response.json(), { number: 9, url: 'https://github.com/StillXP/squilp/issues/9' });
  assert.equal(calls[0].url, 'https://api.github.com/repos/StillXP/squilp/issues');
  assert.deepEqual(calls[1].body.variables, { project: 'PVT_1', item: 'I_9' });
});

test('with keys, a post from another site or without a session is refused', async () => {
  Object.assign(process.env, keys);
  const cookie = sessionCookie('octocat', 'secret').split(';')[0];
  assert.equal((await POST(post(proposal, { cookie, origin: 'https://evil.example' }))).status, 403);
  assert.equal((await POST(post(proposal))).status, 401);
  const invalid = await POST(post({ ...proposal, name: '' }, { cookie }));
  assert.equal(invalid.status, 422);
  assert.deepEqual(Object.keys((await invalid.json()).errors), ['name']);
});
