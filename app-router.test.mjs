import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import appRouter from './experimental/contas/workers/app-router.mjs';

const origin='https://preview.example.test';

test('staging configuration never targets the public Worker or its database',async()=>{
  const stage=JSON.parse(await readFile(new URL('./wrangler.contas-preview.example.jsonc',import.meta.url),'utf8'));
  const current=JSON.parse(await readFile(new URL('./wrangler.jsonc',import.meta.url),'utf8'));
  assert.notEqual(stage.name,current.name);
  assert.equal(current.name,'shy-wood-d0a3');
  assert.equal(stage.main,'./experimental/contas/workers/app-router.mjs');
  assert.equal(stage.assets?.binding,'ASSETS');
  assert.ok(stage.assets?.run_worker_first?.includes('/api/*'));
  assert.equal(stage.vars.EMAIL_ENABLED,'false');
  assert.equal(stage.d1_databases?.[0]?.database_name,'exataslab-auth-piloto-db');
  assert.notEqual(stage.d1_databases?.[0]?.database_id,current.d1_databases?.[0]?.database_id);
});

test('router serves public pages only from ASSETS and never returns SPA HTML for /api',async()=>{
  const seen=[];
  const env={
    APP_ORIGIN:origin,AUTH_SECRET:'a'.repeat(64),PILOT_EMAIL:'owner@example.test',
    DB:{prepare:()=>({bind:()=>({first:async()=>null})})},
    ASSETS:{fetch:async request=>{seen.push(new URL(request.url).pathname);return new Response('static content',{status:200});}}
  };
  const ctx={};
  let r=await appRouter.fetch(new Request(origin+'/app/'),env,ctx);
  assert.equal(r.status,200);
  assert.equal(await r.text(),'static content');
  assert.match(r.headers.get('X-Robots-Tag'),/noindex/);
  assert.equal(r.headers.get('X-Content-Type-Options'),'nosniff');
  assert.deepEqual(seen,['/app/']);
  r=await appRouter.fetch(new Request(origin+'/api/unknown',{headers:{'X-ExatasLab':'auth-pilot'}}),env,ctx);
  assert.equal(r.status,404);
  assert.equal(seen.length,1);
  r=await appRouter.fetch(new Request(origin+'/api/me',{headers:{'X-ExatasLab':'auth-pilot'}}),env,ctx);
  assert.equal(r.status,401);
  assert.equal(seen.length,1);
});

test('router fails closed when static assets binding is unavailable',async()=>{
  const r=await appRouter.fetch(new Request(origin+'/app/'),{}, {});
  assert.equal(r.status,503);
});
