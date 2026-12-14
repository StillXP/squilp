import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import type { Data } from './data.js';
import { createServer } from './server.js';

// A client connected to a server in the same process, for the eval set (0133)
// and tests: the same tools an agent gets over stdio, with no process to start.
export async function connectInMemory(data: Data, name = 'squilp-in-memory'): Promise<Client> {
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
  await createServer(data).connect(serverSide);
  const client = new Client({ name, version: '0.0.0' });
  await client.connect(clientSide);
  return client;
}
