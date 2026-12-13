// What the Proposal and Submission forms send, and the GitHub issues they make
// (decision records 0011 and 0086). No keys here: the functions read them from
// the environment, and without them the forms say they are not set up yet.

const MAX = 5000;

// The kinds of proposal the plan names.
export const kinds = ['component', 'variant', 'token', 'icon', 'pattern'];

// The submission requirements, in the plan's order (Contribution).
export const requirements = [
  'Tokens for all styles; no raw values',
  'Built from existing components and primitives',
  'All states and variants designed in Figma with variables',
  'Works in every color and density mode',
  'WCAG 2.2 AA; zero axe violations',
  'Keyboard map and screen reader test on each platform, with date',
  'Built on web, iOS and Android, or a recorded reason why not',
  'Docs page written from the template',
  'Visual and unit tests',
  'Component metadata file and Code Connect mapping',
  'Changeset',
];

const text = (value) => (typeof value === 'string' ? value.trim() : '');

// Checks one form's fields and returns either the problems, by field, or the
// issue to create.
function check(fields, rules) {
  const errors = {};
  for (const [name, { label, required = true, max = MAX }] of Object.entries(rules)) {
    const value = text(fields[name]);
    if (required && !value) errors[name] = `${label} is required.`;
    else if (value.length > max) errors[name] = `${label} is longer than ${max} characters.`;
  }
  return errors;
}

const quote = (value) => text(value).replace(/\r\n/g, '\n');

export function proposalIssue(fields, login) {
  const errors = check(fields, {
    name: { label: 'The name', max: 80 },
    kind: { label: 'The kind', max: 20 },
    problem: { label: 'The problem' },
    useCases: { label: 'The use cases' },
    existing: { label: 'What you checked in Squilp' },
    priorArt: { label: 'Prior art', required: false },
  });
  if (!errors.kind && !kinds.includes(text(fields.kind))) errors.kind = `The kind is one of ${kinds.join(', ')}.`;
  if (Object.keys(errors).length > 0) return { errors };
  return {
    issue: {
      title: `Proposal: ${text(fields.name)} (${text(fields.kind)})`,
      labels: ['proposal'],
      body: [
        `Proposed by @${login} through the Proposal form.`,
        '',
        '## The problem',
        quote(fields.problem),
        '',
        '## Real use cases',
        quote(fields.useCases),
        '',
        '## What Squilp has today',
        quote(fields.existing),
        '',
        '## Prior art',
        quote(fields.priorArt) || 'None given.',
      ].join('\n'),
    },
  };
}

export function submissionIssue(fields, login, repo) {
  const errors = check(fields, {
    proposal: { label: 'The proposal issue', max: 10 },
    pullRequest: { label: 'The pull request', max: 200 },
    platforms: { label: 'The platforms, or why not all three', max: 1000 },
    screenReaderDate: { label: 'The date of the screen reader test', max: 10 },
    notes: { label: 'Notes', required: false },
  });
  if (!errors.proposal && !/^\d+$/.test(text(fields.proposal))) errors.proposal = 'The proposal issue is its number, such as 42.';
  const pull = new RegExp(`^https://github\\.com/${repo.replace('/', '\\/')}/pull/\\d+$`);
  if (!errors.pullRequest && !pull.test(text(fields.pullRequest))) errors.pullRequest = `The pull request is a link to one in ${repo}.`;
  if (!errors.screenReaderDate && !/^\d{4}-\d{2}-\d{2}$/.test(text(fields.screenReaderDate))) errors.screenReaderDate = 'The date is written as 2026-12-31.';
  const met = Array.isArray(fields.requirements) ? fields.requirements.filter((item) => requirements.includes(item)) : [];
  if (met.length !== requirements.length) errors.requirements = 'Every requirement must be met before a submission.';
  if (Object.keys(errors).length > 0) return { errors };
  return {
    issue: {
      title: `Submission for #${text(fields.proposal)}`,
      labels: ['submission'],
      body: [
        `Submitted by @${login} through the Submission form, for #${text(fields.proposal)}.`,
        '',
        `Pull request: ${text(fields.pullRequest)}`,
        '',
        '## Platforms',
        quote(fields.platforms),
        '',
        '## Requirements',
        ...requirements.map((item) => `- [x] ${item}`),
        '',
        `Screen reader test: ${text(fields.screenReaderDate)}`,
        '',
        '## Notes',
        quote(fields.notes) || 'None.',
      ].join('\n'),
    },
  };
}
