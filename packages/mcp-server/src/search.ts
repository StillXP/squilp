import type { Component } from './data.js';

// Plain keyword search (0063). Every word of the query must appear in the
// component's name, code, category, summary or usage. Name matches rank first.

const words = (text: string) => text.toLowerCase().split(/\s+/).filter(Boolean);

function rank(component: Component, query: string[]): number {
  const name = `${component.name} ${component.code}`.toLowerCase();
  const rest = [
    component.category,
    component.summary,
    ...component.usage.when,
    ...component.usage.whenNot.flatMap(({ situation, instead }) => [situation, instead ?? '']),
  ]
    .join(' ')
    .toLowerCase();
  let score = 0;
  for (const word of query) {
    if (name.includes(word)) score += 2;
    else if (rest.includes(word)) score += 1;
    else return 0;
  }
  return score;
}

export function searchComponents(components: Component[], query: string): Component[] {
  const terms = words(query);
  if (terms.length === 0) return [];
  return components
    .map((component) => ({ component, score: rank(component, terms) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.component.name.localeCompare(b.component.name))
    .map(({ component }) => component);
}
