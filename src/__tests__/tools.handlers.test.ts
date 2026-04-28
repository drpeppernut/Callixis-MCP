import { beforeAll, afterAll, describe, it, expect } from '@jest/globals';
import fs from 'fs/promises';
import path from 'path';

import { handleCallTool } from '../server/tools/index.js';

const TMP_DIR = path.join(process.cwd(), 'tmp_test_dir');
const TMP_FILE = path.join(TMP_DIR, 'test.txt');

beforeAll(async () => {
  await fs.mkdir(TMP_DIR, { recursive: true });
});

afterAll(async () => {
  try {
    await fs.rm(TMP_DIR, { recursive: true, force: true });
  } catch (_) {
    // ignore
  }
});

describe('Tools handlers (filesystem + validation)', () => {
  it('writes and reads a file via tool handlers', async () => {
    const writeReq = { params: { name: 'filesystem_write_file', arguments: { path: TMP_FILE, content: 'hello world' } } };
    const writeRes = await handleCallTool(writeReq as any);
    expect(writeRes).toBeDefined();
    expect(writeRes.content[0].text).toMatch(/File written successfully/);

    const readReq = { params: { name: 'filesystem_read_file', arguments: { path: TMP_FILE } } };
    const readRes = await handleCallTool(readReq as any);
    expect(readRes).toBeDefined();
    expect(readRes.content[0].text).toBe('hello world');
  });

  it('lists directory contents', async () => {
    const listReq = { params: { name: 'filesystem_list_directory', arguments: { path: TMP_DIR } } };
    const listRes = await handleCallTool(listReq as any);
    expect(listRes).toBeDefined();
    const txt = JSON.parse(listRes.content[0].text);
    expect(Array.isArray(txt)).toBe(true);
    expect(txt.some((e: any) => e.name === 'test.txt')).toBe(true);
  });

  it('returns validation error for missing required input', async () => {
    const badReq = { params: { name: 'web_fetch', arguments: { method: 'GET' } } };
    const badRes = await handleCallTool(badReq as any);
    expect(badRes).toBeDefined();
    expect(badRes.isError).toBe(true);
    expect(badRes.content[0].text).toMatch(/Invalid input/);
  });
});
