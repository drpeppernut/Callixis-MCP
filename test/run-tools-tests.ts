import fs from 'fs/promises';
import path from 'path';
import assert from 'assert';
import { handleCallTool } from '../src/server/tools/index.js';

const TMP_DIR = path.join(process.cwd(), 'tmp_quick_tests');
const TMP_FILE = path.join(TMP_DIR, 'test.txt');

async function run() {
  console.log('Quick test runner: starting');
  await fs.mkdir(TMP_DIR, { recursive: true });

  try {
    // Write
    const writeReq = { params: { name: 'filesystem_write_file', arguments: { path: TMP_FILE, content: 'hello quick' } } };
    const writeRes: any = await handleCallTool(writeReq as any);
    assert(writeRes && writeRes.content && /File written successfully/.test(writeRes.content[0].text));

    // Read
    const readReq = { params: { name: 'filesystem_read_file', arguments: { path: TMP_FILE } } };
    const readRes: any = await handleCallTool(readReq as any);
    assert(readRes && readRes.content && readRes.content[0].text === 'hello quick');

    // List
    const listReq = { params: { name: 'filesystem_list_directory', arguments: { path: TMP_DIR } } };
    const listRes: any = await handleCallTool(listReq as any);
    const entries = JSON.parse(listRes.content[0].text);
    assert(Array.isArray(entries));

    // Validation error
    const badReq = { params: { name: 'web_fetch', arguments: { method: 'GET' } } };
    const badRes: any = await handleCallTool(badReq as any);
    assert(badRes && badRes.isError);

    console.log('Quick tests passed');
    return 0;
  } catch (err: any) {
    console.error('Quick tests failed:', err && err.message ? err.message : err);
    return 2;
  } finally {
    try {
      await fs.rm(TMP_DIR, { recursive: true, force: true });
    } catch (_) {}
  }
}

run().then(code => process.exit(code));
