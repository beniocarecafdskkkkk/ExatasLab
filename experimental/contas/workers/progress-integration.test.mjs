/* Requires Miniflare. This file is executed by npm test in the worker directory. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Miniflare} from 'miniflare';
import {createHandler} from './worker.mjs';
const origin='https://pilot.example.test';
const sample=()=>({app:'ExatasLab',schemaVersion:1,questionBankRevision:'audit-2026-v4',
 storage:{'exataslab-study-v3':{theme:'dark',completed:[],answers:{},earned:[],xp:0},exataslab_erros:[]}});

test('progress endpoints require a session, isolate users, and reject stale revisions',async t=>{
 const mf=new Miniflare({modules:true,script:'export default {fetch(){return new Response("stub")}}',d1Databases:['DB']});
 t.after(()=>mf.dispose());
 const db=await mf.getD1Database('DB');
 for(const filename of ['0001_auth.sql','0002_progress.sql']){
   const sql=await readFile(new URL('./migrations/'+filename,import.meta.url),'utf8');
   await db.batch(sql.replace(/--[^\n]*/g,'').split(';').map(x=>x.trim()).filter(Boolean).map(x=>db.prepare(x)));
 }
 const codes=[];const env={DB:db,APP_ORIGIN:origin,AUTH_SECRET:'a'.repeat(64),PILOT_EMAIL:'a@example.test',EMAIL_ENABLED:'true',RESEND_API_KEY:'testing'};
 const handle=createHandler({clock:()=>12345,send:async(_,options)=>{codes.push(JSON.parse(options.body).text.match(/\d{8}/)[0]);return new Response(JSON.stringify({id:'mock'}),{status:200});}});
 const request=(path,{method='GET',body,cookie}={})=>handle(new Request(origin+path,{method,headers:{'X-ExatasLab':'auth-pilot',...(method!=='GET'?{'Content-Type':'application/json',Origin:origin}:{}),...(cookie?{Cookie:cookie}:{})},...(body!==undefined?{body:JSON.stringify(body)}:{})}),env);
 const login=async email=>{
   env.PILOT_EMAIL=email;
   assert.equal((await request('/api/login/request',{method:'POST',body:{email}})).status,202);
   const response=await request('/api/login/verify',{method:'POST',body:{email,code:codes.at(-1)}});
   assert.equal(response.status,200);
   return response.headers.get('Set-Cookie').split(';')[0];
 };
 assert.equal((await request('/api/progress')).status,401);
 const alice=await login('a@example.test');
 assert.equal((await request('/api/progress',{cookie:alice})).status,200);
 const create=await request('/api/progress',{method:'PUT',body:{expectedRevision:0,snapshot:sample()},cookie:alice});
 assert.equal(create.status,200);assert.equal((await create.json()).revision,1);
 const stale=await request('/api/progress',{method:'PUT',body:{expectedRevision:0,snapshot:sample()},cookie:alice});
 assert.equal(stale.status,409);
 const bob=await login('b@example.test');
 const bobData=await (await request('/api/progress',{cookie:bob})).json();
 assert.deepEqual({revision:bobData.revision,snapshot:bobData.snapshot},{revision:0,snapshot:null});
 assert.equal((await request('/api/progress',{cookie:alice})).status,200);
 const post=await request('/api/progress',{method:'POST',body:{},cookie:alice});assert.equal(post.status,405);
 assert.equal((await request('/api/logout',{method:'POST',body:{},cookie:alice})).status,200);
 assert.equal((await request('/api/progress',{cookie:alice})).status,401);
 const rejectedDelete=await request('/api/account',{method:'DELETE',body:{confirm:'NAO'},cookie:bob});
 assert.equal(rejectedDelete.status,400);
 const deleted=await request('/api/account',{method:'DELETE',body:{confirm:'EXCLUIR CONTA'},cookie:bob});
 assert.equal(deleted.status,200);
 assert.equal((await request('/api/progress',{cookie:bob})).status,401);
 assert.equal((await db.prepare("SELECT count(*) n FROM auth_progress").first()).n,1);
});
