import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { closeGraders, grade } from './grade.js';

after(closeGraders);

// The graders, on fixed answers, so they are tested without a model (0133).

const good = `import { Badge, Heading, Stack, Text } from '@squilp/react';

export default function Standings() {
  return (
    <Stack gap="md">
      <Heading level={1}>Standings</Heading>
      <div className="grid grid-cols-2 gap-stack-sm p-inset-md bg-raised rounded-container">
        <Text>Dig Deep</Text>
        <Badge tone="success">Playoffs</Badge>
      </div>
    </Stack>
  );
}
`;

test('an answer built from Squilp passes every grader', async () => {
  const { pass, results } = await grade(good, ['Badge', 'Heading']);
  assert.deepEqual(results, { components: [], usage: [], lint: [], build: [], axe: [] });
  assert.equal(pass, true);
});

test('each grader catches its own problem', async () => {
  const bad = `import styled from 'styled-components';
import { Heading, Buton } from '@squilp/react';

export default function Standings() {
  return (
    <div className="p-[13px] bg-blue-500" style={{ color: '#ff6600' }}>
      <Heading level={1} size="huge">Standings</Heading>
      <button>Save</button>
      <Buton />
    </div>
  );
}
`;
  const { pass, results } = await grade(bad, ['DataTable']);
  assert.equal(pass, false);
  assert.ok(results.components.includes('imports styled-components'));
  assert.ok(results.components.includes('does not use DataTable'));
  assert.ok(results.components.some((problem) => problem.includes('<button>')));
  assert.ok(results.usage.some((problem) => problem.includes('#ff6600')));
  assert.ok(results.usage.some((problem) => problem.includes('Buton')));
  assert.ok(results.lint.some((problem) => problem.includes('p-[13px]')) || results.lint.length > 0);
  assert.ok(results.build.some((problem) => /huge|Buton/.test(problem)));
  // Buton does not exist, so the screen cannot render.
  assert.ok(results.axe.some((problem) => problem.startsWith('does not render')));
});

test('axe finds an inaccessible screen', async () => {
  const unlabeled = `import { Stack, Text } from '@squilp/react';

export default function Logo() {
  return (
    <Stack gap="md">
      <Text>Scores</Text>
      <img src="logo.png" />
    </Stack>
  );
}
`;
  const { results } = await grade(unlabeled, []);
  assert.ok(results.axe.some((problem) => problem.startsWith('image-alt')));
});

test('item types work without a node type argument (0139)', async () => {
  const typed = `import { DataTable, List, type DataTableColumn, type ListItem } from '@squilp/react';

type Row = { team: string; won: number };

const columns: DataTableColumn<Row>[] = [
  { key: 'team', header: 'Team', rowHeader: true },
  { key: 'won', header: 'Won', align: 'end', cell: (row) => <strong>{row.won}</strong> },
];
const items: ListItem[] = [{ key: 'a', title: 'Dig Deep', trailing: <span>21</span> }];

export default function Standings() {
  return (
    <>
      <DataTable caption="Standings" columns={columns} rows={[{ team: 'Dig Deep', won: 3 }]} rowKey={(row) => row.team} />
      <List label="Teams" items={items} />
    </>
  );
}
`;
  const { results } = await grade(typed, ['DataTable', 'List']);
  assert.deepEqual(results.build, []);
});
