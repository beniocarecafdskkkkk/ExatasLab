import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { validatePreviewConfig, makeDryRunConfig } from './validate-contas-preview.mjs';

const read = async file => JSON.parse(await readFile(new URL('../' + file, import.meta.url), 'utf8'));

test('Cloudflare preview never targets the public Worker or shared D1', async () => {
  const publicConfig = await read('wrangler.jsonc');
  const preview = await read('wrangler.contas-preview.example.jsonc');
  assert.equal(validatePreviewConfig(publicConfig, preview), true);
  assert.notEqual(publicConfig.name, preview.name);
  assert.equal(preview.vars.EMAIL_ENABLED, 'false');
});

test('synthetic dry-run config is valid, contains no live D1 ID, and does not mutate source', async () => {
  const publicConfig = await read('wrangler.jsonc');
  const preview = await read('wrangler.contas-preview.example.jsonc');
  const original = JSON.stringify(preview);
  const disposable = makeDryRunConfig(publicConfig, preview);
  assert.equal(disposable.d1_databases[0].database_id, '00000000-0000-4000-8000-000000000000');
  assert.equal(disposable.name, 'exataslab-contas-preview');
  assert.equal(disposable.vars.EMAIL_ENABLED, 'false');
  assert.equal(JSON.stringify(preview), original);
});

test('rejects production Worker names, mail activation, unsafe routes and wrong D1', async () => {
  const publicConfig = await read('wrangler.jsonc');
  const preview = await read('wrangler.contas-preview.example.jsonc');
  const mutate = change => {
    const v = structuredClone(preview);
    change(v);
    assert.throws(() => validatePreviewConfig(publicConfig, v), /bloqueado/);
  };
  mutate(v => { v.name = publicConfig.name; });
  mutate(v => { v.vars.EMAIL_ENABLED = 'true'; });
  mutate(v => { v.routes = ['shy-wood-d0a3.kauanatanael673.workers.dev/*']; });
  mutate(v => { v.d1_databases[0].database_name = 'production-db'; });
  mutate(v => { v.assets.run_worker_first = []; });
  mutate(v => { v.vars.AUTH_SECRET = 'test-placeholder'; });
});
