import { readFile } from 'node:fs/promises';

// What the server reads: the token catalog from @squilp/tokens and the combined
// component metadata from @squilp/core (0032, 0063). Both are the installed
// versions, so an agent never gets data for another release.

export interface ResolvedValue {
  value: unknown;
  // Each token the value points at, in order, ending at a primitive.
  aliases: string[];
}

export interface Token {
  type: string;
  category: string;
  description?: string;
  cssVariable?: string;
  tailwind: string[];
  value?: unknown;
  aliases?: string[];
  // Color tokens have a value per color mode in place of one value.
  modes?: Record<string, ResolvedValue>;
}

export interface TokenCatalog {
  modes: string[];
  tokens: Record<string, Token>;
}

export interface Component {
  name: string;
  code: string;
  category: string;
  summary: string;
  status: string;
  platforms: Record<string, { supported: boolean; reason?: string }>;
  usage: { when: string[]; whenNot: { situation: string; instead?: string }[] };
  [key: string]: unknown;
}

export interface Data {
  version: string;
  tokens: TokenCatalog;
  components: Record<string, Component>;
}

const readJson = async <T>(specifier: string): Promise<T> =>
  JSON.parse(await readFile(new URL(import.meta.resolve(specifier)), 'utf8')) as T;

export async function loadData(): Promise<Data> {
  const [own, tokens, metadata] = await Promise.all([
    readJson<{ version: string }>('../package.json'),
    readJson<TokenCatalog>('@squilp/tokens/tokens.json'),
    readJson<{ components: Record<string, Component> }>('@squilp/core/metadata.json'),
  ]);
  return { version: own.version, tokens, components: metadata.components };
}
