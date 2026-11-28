import { McpServer } from '@modelcontextprotocol/server';
import { StdioServerTransport } from '@modelcontextprotocol/server/stdio';
import * as z from 'zod/v4';
import { filterPlaces } from '../src/filter.mjs';
import { places } from '../src/places.mjs';

const server = new McpServer({ name: 'place-list', version: '1.0.0' });
server.registerTool('query_places', {
  description: '按城市和名称关键词查询固定的虚构地点样例，不提供真实地图数据。城市精确匹配，关键词去除首尾空白并忽略大小写；省略条件查询全部。',
  inputSchema: z.strictObject({
    city: z.string().optional().describe('城市名称，省略或空字符串表示全部城市'),
    keyword: z.string().optional().describe('地点名称关键词，省略表示不限名称'),
  }),
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
}, async ({ city = '', keyword = '' }) => {
  const matches = filterPlaces(places, { city, keyword });
  const result = { source: 'fictional-local-fixtures', count: matches.length, places: matches };
  return { content: [{ type: 'text', text: JSON.stringify(result) }], structuredContent: result };
});

await server.connect(new StdioServerTransport());
