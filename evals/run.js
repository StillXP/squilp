import Anthropic from '@anthropic-ai/sdk';
import { spawn } from 'node:child_process';
import console from 'node:console';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import process from 'node:process';
import { setTimeout, clearTimeout } from 'node:timers';
import { fileURLToPath } from 'node:url';
import { connectInMemory, loadData } from '../packages/mcp-server/dist/index.js';
import { closeGraders, grade } from './grade.js';
import { tasks } from './tasks.js';

// Runs the eval set (0133): each task goes to Claude with the Squilp MCP
// server's tools, and its answer is graded by code. Runs on release, or by hand:
//   pnpm build && pnpm evals            (all tasks, through the API: costs money)
//   pnpm evals standings team-form      (some)
//   pnpm evals:claude-code [tasks]      (through Claude Code on your plan, 0138)
// The API runner needs ANTHROPIC_API_KEY, or an `ant auth login` profile. The
// Claude Code runner needs `claude` signed in to a Claude plan.

const model = 'claude-opus-5-5';
const maxTurns = 20;
const claudeCodeTimeoutMs = 15 * 60 * 1000;
const minPassRate = Number(process.env.EVAL_MIN_PASS ?? '0.9');

const brief = `You build screens for VolleyXP, a volleyball league web app, with the Squilp design system.
Write one React component in TypeScript (TSX) that default-exports the screen. Use Squilp components from '@squilp/react' for every control, text and status, and Tailwind classes from Squilp's theme only for page layout. Never use raw colors, sizes or durations, other UI libraries, or plain HTML elements a Squilp component replaces.
Use the squilp tools to find components, read their props and tokens, and check your code before you hand it over.`;
const system = `${brief} When it is ready, call submit_screen with the whole file.`;
const claudeCodeSystem = `${brief} When it is ready, give the whole file as your answer's code.`;

const submit = {
  name: 'submit_screen',
  description: 'Hands over the finished screen: one TSX file that default-exports a React component.',
  input_schema: {
    type: 'object',
    properties: { code: { type: 'string', description: 'The whole TSX file' } },
    required: ['code'],
    additionalProperties: false,
  },
  strict: true,
};

async function connectSquilp() {
  const mcp = await connectInMemory(await loadData(), 'squilp-evals');
  const { tools } = await mcp.listTools();
  return {
    mcp,
    tools: tools.map(({ name, description, inputSchema }) => ({ name, description: description ?? '', input_schema: inputSchema })),
  };
}

async function runTask(client, squilp, task) {
  const messages = [{ role: 'user', content: task.prompt }];
  const usage = { input: 0, cached: 0, output: 0 };
  for (let turn = 0; turn < maxTurns; turn += 1) {
    const response = await client.beta.messages.create({
      model,
      max_tokens: 16000,
      // A refusal is retried on the default fallback model, inside the same call.
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'high' },
      // Each turn resends the conversation so far; caching bills that part at a tenth.
      cache_control: { type: 'ephemeral' },
      system,
      tools: [...squilp.tools, submit],
      messages,
    });
    usage.input += response.usage.input_tokens + (response.usage.cache_creation_input_tokens ?? 0);
    usage.cached += response.usage.cache_read_input_tokens ?? 0;
    usage.output += response.usage.output_tokens;
    if (response.stop_reason === 'refusal') return { error: 'refused', usage };
    // Thinking blocks go back unchanged with the rest of the turn.
    messages.push({ role: 'assistant', content: response.content });
    const calls = response.content.filter((block) => block.type === 'tool_use');
    if (calls.length === 0) return { error: `stopped without submitting (${response.stop_reason})`, usage };
    const submitted = calls.find((call) => call.name === submit.name);
    if (submitted) {
      const code = typeof submitted.input?.code === 'string' ? submitted.input.code : '';
      return { code, usage, turns: turn + 1 };
    }
    const results = await Promise.all(
      calls.map(async (call) => {
        try {
          const result = await squilp.mcp.callTool({ name: call.name, arguments: call.input });
          const text = result.content.map((part) => (part.type === 'text' ? part.text : '')).join('\n');
          return { type: 'tool_result', tool_use_id: call.id, content: text, is_error: Boolean(result.isError) };
        } catch (error) {
          return { type: 'tool_result', tool_use_id: call.id, content: String(error), is_error: true };
        }
      }),
    );
    messages.push({ role: 'user', content: results });
  }
  return { error: `no answer after ${maxTurns} turns`, usage };
}

// Runs a task through Claude Code in print mode (0138), signed in to a Claude
// plan, so it uses the plan's limits rather than API billing. It starts in an
// empty folder, with no settings, no built-in tools and only the Squilp MCP
// server, and returns its answer as structured output.
function runTaskWithClaudeCode(task) {
  return new Promise((resolve) => {
    const usage = { input: 0, cached: 0, output: 0 };
    const finish = (dir, result) => rm(dir, { recursive: true, force: true }).then(() => resolve(result));
    mkdtemp(join(tmpdir(), 'squilp-eval-')).then((dir) => {
      const server = fileURLToPath(new URL('../packages/mcp-server/dist/bin.js', import.meta.url));
      const mcpConfig = { mcpServers: { squilp: { command: process.execPath, args: [server] } } };
      const schema = {
        type: 'object',
        properties: { code: { type: 'string', description: 'The whole TSX file' } },
        required: ['code'],
        additionalProperties: false,
      };
      // Without an API key in its environment, Claude Code signs in with the plan.
      const env = { ...process.env };
      delete env.ANTHROPIC_API_KEY;
      delete env.ANTHROPIC_AUTH_TOKEN;
      const args = [
        '-p', task.prompt,
        '--model', model,
        '--effort', 'high',
        '--append-system-prompt', claudeCodeSystem,
        '--output-format', 'json',
        '--json-schema', JSON.stringify(schema),
        '--mcp-config', JSON.stringify(mcpConfig),
        '--strict-mcp-config',
        '--tools', '',
        '--allowedTools', 'mcp__squilp',
        '--setting-sources', '',
        '--no-session-persistence',
      ];
      const child = spawn('claude', args, { cwd: dir, env, stdio: ['ignore', 'pipe', 'pipe'] });
      let out = '';
      let err = '';
      child.stdout.on('data', (chunk) => { out += chunk; });
      child.stderr.on('data', (chunk) => { err += chunk; });
      const timer = setTimeout(() => child.kill(), claudeCodeTimeoutMs);
      child.on('error', (error) => { clearTimeout(timer); finish(dir, { error: `could not start claude: ${error.message}`, usage }); });
      child.on('close', (status) => {
        clearTimeout(timer);
        let result;
        try { result = JSON.parse(out); } catch {
          return finish(dir, { error: `claude exited ${status} without a result${err ? `: ${err.trim().slice(0, 300)}` : ''}`, usage });
        }
        const u = result.usage ?? {};
        usage.input = (u.input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0);
        usage.cached = u.cache_read_input_tokens ?? 0;
        usage.output = u.output_tokens ?? 0;
        const code = result.structured_output?.code;
        if (result.is_error || typeof code !== 'string') {
          return finish(dir, { error: `no answer (${result.subtype ?? result.terminal_reason ?? 'unknown'})`, usage, turns: result.num_turns });
        }
        return finish(dir, { code, usage, turns: result.num_turns });
      });
    });
  });
}

const viaClaudeCode = process.argv.includes('--claude-code');
const only = process.argv.slice(2).filter((arg) => !arg.startsWith('--'));
const chosen = only.length > 0 ? tasks.filter(({ id }) => only.includes(id)) : tasks;
const client = viaClaudeCode ? null : new Anthropic();
const squilp = viaClaudeCode ? null : await connectSquilp();
const report = [];

for (const task of chosen) {
  const answer = viaClaudeCode ? await runTaskWithClaudeCode(task) : await runTask(client, squilp, task);
  const graded = answer.code ? await grade(answer.code, task.uses) : { pass: false, results: { error: [answer.error] } };
  report.push({ id: task.id, ...graded, turns: answer.turns, usage: answer.usage, code: answer.code });
  const problems = Object.values(graded.results).flat();
  console.log(`${graded.pass ? 'PASS' : 'FAIL'}  ${task.id}${problems.length > 0 ? `\n      ${problems.slice(0, 5).join('\n      ')}` : ''}`);
}

const passed = report.filter(({ pass }) => pass).length;
const rate = passed / report.length;
await mkdir(new URL('.out/', import.meta.url), { recursive: true });
await writeFile(new URL('.out/report.json', import.meta.url), JSON.stringify({ model, runner: viaClaudeCode ? 'claude-code' : 'api', passed, total: report.length, report }, null, 2));
console.log(`\n${passed} of ${report.length} passed (${Math.round(rate * 100)}%); the release needs ${Math.round(minPassRate * 100)}%. Report: evals/.out/report.json`);
await squilp?.mcp.close();
await closeGraders();
if (rate < minPassRate) process.exitCode = 1;
