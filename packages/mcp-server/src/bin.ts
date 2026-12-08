#!/usr/bin/env node
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { loadData } from './data.js';
import { createServer } from './server.js';

// Runs the server locally over stdio, for an MCP client such as Claude Code.
const server = createServer(await loadData());
await server.connect(new StdioServerTransport());
