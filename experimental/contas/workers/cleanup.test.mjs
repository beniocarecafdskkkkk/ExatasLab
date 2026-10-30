import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Miniflare} from 'miniflare';
import {readFile} from 'node:fs/promises';
import {cleanupAuthData} from './cleanup.mjs';

test('expired sessions/challenges/limits are pruned while active data survives',async t=>{
  const mf=new Miniflare({modules:true,script:'export default {fetch(){return new Response("test")}}',d1Databases:['DB']});
  t.after(()=>mf.dispose());
  const db=await mf.getD1Database('DB');
  const sql=await readFile(new URL('./migrations/0001_auth.sql',import.meta.url),'utf8');
  await db.batch(sql.replace(/--[^\n]*/g,'').split(';').map(x=>x.trim()).filter(Boolean).map(x=>db.prepare(x)));
  await db.prepare('INSERT INTO auth_users(id,email) VALUES (?,?)').bind('u1','student@example.test').run();
  for(const [digest,expires] of [['expired',100],['active',130000]])
    await db.prepare('INSERT INTO auth_sessions(digest,user_id,expires) VALUES(?,?,?)').bind(digest,'u1',expires).run();
  for(const [bucket,start] of [['old',10],['fresh',119900]])
    await db.prepare('INSERT INTO auth_limits(bucket,start,count) VALUES(?,?,1)').bind(bucket,start).run();
  await db.prepare('INSERT INTO auth_challenges(email,id,digest,expires,attempts,sent,ready) VALUES(?,?,?,?,0,?,0)')
    .bind('student@example.test','id','digest',100,100).run();
  await cleanupAuthData(db,120000);
  assert.deepEqual((await db.prepare('SELECT digest FROM auth_sessions').all()).results.map(x=>x.digest),['active']);
  assert.deepEqual((await db.prepare('SELECT bucket FROM auth_limits').all()).results.map(x=>x.bucket),['fresh']);
  assert.equal((await db.prepare('SELECT count(*) n FROM auth_challenges').first()).n,0);
  assert.equal((await db.prepare('SELECT count(*) n FROM auth_users').first()).n,1);
});
