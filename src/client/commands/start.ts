import { CallixisMCPClient } from '../index.js';

export async function startCommand() {
  const client = new CallixisMCPClient();
  await client.connectToServer();
  console.log('Client started (placeholder)');
}
