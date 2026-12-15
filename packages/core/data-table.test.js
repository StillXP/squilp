import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dataTableRows, dataTableValue, nextDataTableSort } from './dist/index.js';

const teams = [
  { id: 'a', team: 'Sandstorm', won: 3, ratio: 2.5 },
  { id: 'b', team: 'Dig Deep', won: 5, ratio: null },
  { id: 'c', team: 'Block Party', won: 3, ratio: 1.2 },
  { id: 'd', team: 'team 10', won: 1, ratio: 0.4 },
  { id: 'e', team: 'team 9', won: 0, ratio: 0.1 },
];
const columns = [{ key: 'team' }, { key: 'won' }, { key: 'ratio' }];
const ids = (rows) => rows.map((row) => row.id).join('');

test('dataTableValue reads row[key], or the column value', () => {
  assert.equal(dataTableValue(teams[0], { key: 'won' }), 3);
  assert.equal(dataTableValue(teams[0], { key: 'won', value: (row) => row.won * 2 }), 6);
  assert.equal(dataTableValue({ done: true }, { key: 'done' }), 'true');
});

test('dataTableRows sorts by a column either way, keeping equal rows in order', () => {
  assert.equal(ids(dataTableRows(teams, columns, { sort: { key: 'won', direction: 'descending' } })), 'bacde');
  assert.equal(ids(dataTableRows(teams, columns, { sort: { key: 'won', direction: 'ascending' } })), 'edacb');
});

test('dataTableRows sorts text naturally, and empty values last either way', () => {
  assert.equal(ids(dataTableRows(teams, columns, { sort: { key: 'team', direction: 'ascending' } })), 'cbaed');
  assert.equal(ids(dataTableRows(teams, columns, { sort: { key: 'ratio', direction: 'ascending' } })), 'edcab');
  assert.equal(ids(dataTableRows(teams, columns, { sort: { key: 'ratio', direction: 'descending' } })), 'acdeb');
});

test('dataTableRows keeps rows with a value containing the query, ignoring case', () => {
  assert.equal(ids(dataTableRows(teams, columns, { query: 'TEAM' })), 'de');
  assert.equal(ids(dataTableRows(teams, columns, { query: '2.5' })), 'a');
  assert.equal(ids(dataTableRows(teams, columns, { query: '  ' })), 'abcde');
  assert.equal(ids(dataTableRows(teams, columns, { query: 'team', sort: { key: 'won', direction: 'ascending' } })), 'ed');
});

test('dataTableRows leaves the rows given alone', () => {
  const before = ids(teams);
  dataTableRows(teams, columns, { sort: { key: 'won', direction: 'ascending' } });
  assert.equal(ids(teams), before);
});

test('nextDataTableSort starts ascending, then turns around', () => {
  assert.deepEqual(nextDataTableSort(null, 'won'), { key: 'won', direction: 'ascending' });
  assert.deepEqual(nextDataTableSort({ key: 'won', direction: 'ascending' }, 'won'), { key: 'won', direction: 'descending' });
  assert.deepEqual(nextDataTableSort({ key: 'won', direction: 'descending' }, 'won'), { key: 'won', direction: 'ascending' });
  assert.deepEqual(nextDataTableSort({ key: 'won', direction: 'descending' }, 'team'), { key: 'team', direction: 'ascending' });
});
