import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';

const client = new Client({ name: 'place-demo', version: '1.0.0' });
const transport = new StdioClientTransport({
  command: process.execPath,
  args: [fileURLToPath(new URL('./server.mjs', import.meta.url))],
});
try {
  await client.connect(transport);
  const { tools } = await client.listTools();
  console.log('工具:', tools.map((tool) => tool.name).join(', '));
  for (const args of [{ city: '南京', keyword: '公园' }, { city: '苏州', keyword: '公园' }, { city: 42 }]) {
    const result = await client.callTool({ name: 'query_places', arguments: args });
    console.log(JSON.stringify({ input: args, result }, null, 2));
  }
} finally {
  await client.close();
}
