// Turns a Proposal or Submission form into a GitHub issue, and adds it to the
// project board when one is set (decision records 0011 and 0086).
import { proposalIssue, submissionIssue } from './_contribute.js';
import { json, notSetUp, readSession, settings } from './_session.js';

const github = (token, path, body) =>
  fetch(`https://api.github.com${path}`, {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json', 'content-type': 'application/json', 'user-agent': 'squilp-contribute' },
    body: JSON.stringify(body),
  });

export async function POST(request) {
  const config = settings();
  if (!config) return notSetUp();
  // Only this site's own pages may post, so another site cannot use a visitor's session.
  if (request.headers.get('origin') !== new URL(request.url).origin) return json({ error: 'This form only works on the Squilp docs site.' }, 403);
  const login = readSession(request, config.secret);
  if (!login) return json({ error: 'Sign in with GitHub first.' }, 401);
  let fields;
  try {
    fields = await request.json();
  } catch {
    return json({ error: 'The form did not arrive whole. Try again.' }, 400);
  }
  const form = fields?.form;
  const result = form === 'proposal' ? proposalIssue(fields, login) : form === 'submission' ? submissionIssue(fields, login, config.repo) : { errors: { form: 'Unknown form.' } };
  if (result.errors) return json({ errors: result.errors }, 422);
  const created = await github(config.token, `/repos/${config.repo}/issues`, result.issue);
  if (!created.ok) return json({ error: 'GitHub did not take the issue. Try again later.' }, 502);
  const issue = await created.json();
  if (config.project) {
    // A failure here leaves the issue in place: a maintainer adds it to the board.
    await github(config.token, '/graphql', { query: 'mutation($project: ID!, $item: ID!) { addProjectV2ItemById(input: { projectId: $project, contentId: $item }) { item { id } } }', variables: { project: config.project, item: issue.node_id } }).catch(() => null);
  }
  return json({ number: issue.number, url: issue.html_url }, 201);
}
