// Generates each component's props in its metadata file from the shared props
// types in src/components (decision records 0032 and 0067). Run with --check to
// fail when a file is out of date instead of writing it.
import console from 'node:console';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const source = new URL('../src/components/index.ts', import.meta.url);
const folder = new URL('components/', import.meta.url);

// The platforms' React node type, which the shared types take as a parameter.
const nodeType = 'ReactNode';

function literalValue(type) {
  if (type.isStringLiteral() || type.isNumberLiteral()) return type.value;
  return undefined;
}

// TypeScript keeps a union's members in its own order, so values take the order
// of the exported list with the same members, such as textVariants, or else
// alphabetical order.
function ordered(values, lists) {
  const key = (list) => JSON.stringify([...list].sort());
  return lists.find((list) => key(list) === key(values)) ?? [...values].sort();
}

function describeType(checker, symbol, lists) {
  const declared = checker.getTypeOfSymbol(symbol);
  if (declared.flags & ts.TypeFlags.TypeParameter) return { type: nodeType };
  const type = checker.getNonNullableType(declared);
  // An optional node prop, such as Card's media, is the parameter made non-nullable.
  if (type.flags & ts.TypeFlags.TypeParameter || /^NonNullable<\w+>$/.test(checker.typeToString(type))) return { type: nodeType };
  if (type.flags & ts.TypeFlags.Boolean) return { type: 'boolean' };
  const members = type.isUnion() ? type.types : [type];
  const values = members.map(literalValue);
  if (values.every((value) => value !== undefined)) {
    return { type: typeof values[0], values: ordered(values, lists) };
  }
  return { type: nodeFree(checker.typeToString(type, undefined, ts.TypeFormatFlags.NoTruncation)) };
}

// The packages' exports default the node argument to their own React node type
// (0139), so a named type is written without it: ListItem, DataTableColumn<Row>.
// A node anywhere else, such as what a cell returns, is React's.
function nodeFree(text) {
  return text.replace(/<Node>/g, '').replace(/, Node>/g, '>').replace(/\bNode\b/g, nodeType);
}

// The exported interface a prop takes, alone or in a list, such as ListItem in
// ListItem[]. Agents read its fields from the metadata (0139).
function namedShape(checker, symbol, exported) {
  const type = checker.getNonNullableType(checker.getTypeOfSymbol(symbol));
  const members = type.isUnion() ? type.types : [type];
  for (const member of members) {
    const item = checker.isArrayType(member) ? checker.getTypeArguments(member)[0] : member;
    const name = item.getSymbol()?.name;
    if (name && exported.has(name) && item.getSymbol().flags & ts.SymbolFlags.Interface) return item;
  }
  return undefined;
}

function parseDefault(text, values) {
  if (text === 'true' || text === 'false') return text === 'true';
  if (values && typeof values[0] === 'number') return Number(text);
  return text;
}

function describeProp(checker, symbol, lists, exported) {
  const { type, values } = describeType(checker, symbol, lists);
  const tags = Object.fromEntries(
    symbol.getJsDocTags(checker).map((tag) => [tag.name, ts.displayPartsToString(tag.text).trim()]),
  );
  const prop = { name: symbol.name, type };
  if (values) prop.values = values;
  if (tags.default !== undefined) prop.default = parseDefault(tags.default, values);
  prop.required = (symbol.flags & ts.SymbolFlags.Optional) === 0;
  prop.description = ts.displayPartsToString(symbol.getDocumentationComment(checker)).replace(/\s+/g, ' ').trim();
  if (tags.platform) prop.platformOnly = tags.platform.split(/,\s*/);
  const shape = namedShape(checker, symbol, exported);
  if (shape) prop.fields = checker.getPropertiesOfType(shape).map((field) => describeProp(checker, field, lists, exported));
  return prop;
}

// The props of every exported <Code>Props type, keyed by code name.
export function sharedProps() {
  const file = fileURLToPath(source);
  const program = ts.createProgram([file], {
    strict: true,
    module: ts.ModuleKind.NodeNext,
    moduleResolution: ts.ModuleResolutionKind.NodeNext,
    noEmit: true,
  });
  const checker = program.getTypeChecker();
  const exports = checker.getExportsOfModule(checker.getSymbolAtLocation(program.getSourceFile(file)));
  // The exported lists of values, such as textVariants.
  const lists = exports
    .map((exported) => checker.getTypeOfSymbol(exported))
    .filter((type) => checker.isTupleType(type))
    .map((type) => checker.getTypeArguments(type).map(literalValue))
    .filter((values) => values.length > 0 && values.every((value) => value !== undefined));
  const names = new Set(exports.map((exported) => exported.name));
  const props = {};
  for (const exported of exports) {
    const match = exported.name.match(/^(\w+)Props$/);
    if (!match) continue;
    const symbol = exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
    const type = checker.getDeclaredTypeOfSymbol(symbol);
    props[match[1]] = checker.getPropertiesOfType(type).map((prop) => describeProp(checker, prop, lists, names));
  }
  return props;
}

// Puts the generated props into each metadata file. Returns the files that changed.
export async function updateProps({ write }) {
  const props = sharedProps();
  const changed = [];
  for (const name of (await readdir(folder)).filter((file) => file.endsWith('.json')).sort()) {
    const url = new URL(name, folder);
    const text = (await readFile(url, 'utf8')).replace(/\r\n/g, '\n');
    const metadata = JSON.parse(text);
    if (!props[metadata.code]) continue;
    metadata.api = { ...metadata.api, props: props[metadata.code] };
    const next = `${JSON.stringify(metadata, null, 2)}\n`;
    if (next === text) continue;
    changed.push(name);
    if (write) await writeFile(url, next);
  }
  return changed;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes('--check');
  const changed = await updateProps({ write: !check });
  if (check && changed.length > 0) {
    console.error(`Props are out of date in ${changed.join(', ')}. Run pnpm --filter @squilp/core props.`);
    process.exitCode = 1;
  } else if (!check) {
    console.log(changed.length > 0 ? `Updated ${changed.join(', ')}` : 'Props are up to date');
  }
}
