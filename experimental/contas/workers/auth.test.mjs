import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Miniflare} from 'miniflare';
import {createHandler,email,code} from './worker.mjs';
const origin='https://pilot.example.test', owner='owner@example.test';
async function fixture(t, options={}) {
 const mf=new Miniflare({modules:true,script:'export default {fetch(){return new Response("test")}}',d1Databases:['DB']});
 t.after(()=>mf.dispose()); const db=await mf.getD1Database('DB');
 const sql=await readFile(new URL('./migrations/0001_auth.sql',import.meta.url),'utf8');
 await db.batch(sql.replace(/--[^\n]*/g,'').split(';').map(x=>x.trim()).filter(Boolean).map(x=>db.prepare(x)));
 let now=10000,calls=[],mode='ok';
 const env={DB:db,APP_ORIGIN:origin,AUTH_SECRET:'a'.repeat(64),PILOT_EMAIL:owner,EMAIL_ENABLED:'true',RESEND_API_KEY:'test-placeholder',...options};
 const handle=createHandler({clock:()=>now,send:async(url,opts)=>{calls.push({url,opts,payload:JSON.parse(opts.body)}); if(mode==='throw')throw Error('secret-provider-error'); return new Response(JSON.stringify(mode==='bad'?{}:{id:'mock-id'}),{status:mode==='fail'?403:200});}});
 const request=(path,data,opts={})=>handle(new Request(origin+path,{method:opts.method||'POST',headers:{Origin:origin,'X-ExatasLab':'auth-pilot','Content-Type':'application/json',...opts.headers},...(opts.method==='GET'?{}:{body:JSON.stringify(data??{})})}),env);
 const issue=()=>request('/api/login/request',{email:owner});
 const last=()=>calls.at(-1).payload.text.match(/\d{8}/)[0];
 const verify=(c=last())=>request('/api/login/verify',{email:owner,code:c});
 return {db,env,request,issue,last,verify,calls,handle,advance:n=>now+=n,setMode:m=>mode=m};
}
test('validação de email e geração de códigos',()=>{
 assert.equal(email(' Owner@Example.test '),owner);
 for(const e of ['a@localhost','a..b@example.com','a@-bad.com','a@example.com\r\nBcc:x',null])assert.throws(()=>email(e));
 for(let i=0;i<100;i++)assert.match(code(),/^[0-9]{8}$/);
});
test('fluxo completo, cookie, hashes, logout e uso único',async t=>{
 const f=await fixture(t);assert.equal((await f.issue()).status,202);
 assert.equal((await f.db.prepare('SELECT count(*) n FROM auth_users').first()).n,0);
 assert.notEqual((await f.db.prepare('SELECT digest FROM auth_challenges').first()).digest,f.last());
 const r=await f.verify();assert.equal(r.status,200);const set=r.headers.get('Set-Cookie');
 for(const flag of ['HttpOnly','Secure','SameSite=Strict','Path=/','Max-Age=3600'])assert.ok(set.includes(flag));
 const cookie=set.split(';')[0];assert.notEqual((await f.db.prepare('SELECT digest FROM auth_sessions').first()).digest,cookie.split('=')[1]);
 const me=await f.handle(new Request(origin+'/api/me',{headers:{Cookie:cookie,'X-ExatasLab':'auth-pilot'}}),f.env);
 assert.equal(me.status,200);assert.equal((await me.json()).user.email,owner);
 assert.equal((await f.request('/api/logout',{}, {headers:{Cookie:cookie}})).status,200);
 assert.equal((await f.request('/api/me',null,{method:'GET',headers:{Cookie:cookie}})).status,401);
 assert.equal((await f.verify()).status,401);
});
test('confirmações simultâneas criam exatamente uma sessão',async t=>{
 const f=await fixture(t);await f.issue();const c=f.last();
 const rs=await Promise.all(Array.from({length:8},()=>f.verify(c)));
 assert.equal(rs.filter(r=>r.status===200).length,1);
 assert.equal((await f.db.prepare('SELECT count(*) n FROM auth_sessions').first()).n,1);
});
test('cinco erros concorrentes bloqueiam o código correto',async t=>{
 const f=await fixture(t);await f.issue();const wrong=f.last()==='00000000'?'11111111':'00000000';
 await Promise.all(Array.from({length:5},()=>f.verify(wrong)));
 assert.equal((await f.verify()).status,401);
 assert.equal((await f.db.prepare('SELECT attempts FROM auth_challenges').first()).attempts,5);
});
test('expiração exata do código e da sessão',async t=>{
 const f=await fixture(t);await f.issue();f.advance(600);assert.equal((await f.verify()).status,401);
 await f.issue();const r=await f.verify();assert.equal(r.status,200);f.advance(3600);
 assert.equal((await f.request('/api/me',null,{method:'GET',headers:{Cookie:r.headers.get('Set-Cookie').split(';')[0]}})).status,401);
});
test('reenvio concorrente, invalidação anterior e limite por email',async t=>{
 const f=await fixture(t);await f.issue();const old=f.last();await f.issue();assert.equal(f.calls.length,1);
 f.advance(61);await Promise.all([f.issue(),f.issue()]);assert.equal(f.calls.length,2);
 assert.equal((await f.verify(old)).status,401);assert.equal((await f.verify()).status,200);
 f.advance(61);await f.issue();f.advance(61);assert.equal((await f.issue()).status,429);
});
test('falhas de envio não vazam nem deixam código válido',async t=>{
 for(const mode of ['throw','fail','bad']) {const f=await fixture(t);f.setMode(mode);const r=await f.issue();assert.equal(r.status,202);assert.ok(!(await r.text()).includes('secret'));assert.equal((await f.verify()).status,401);}
 const f=await fixture(t,{EMAIL_ENABLED:'false'});assert.equal((await f.issue()).status,202);assert.equal(f.calls.length,0);
});
test('piloto restrito e resposta uniforme para conta nova/existente',async t=>{
 const f=await fixture(t);const a=await (await f.request('/api/login/request',{email:'other@example.test'})).text();assert.equal(f.calls.length,0);
 const b=await (await f.issue()).text();await f.verify();f.advance(61);const c=await (await f.issue()).text();assert.equal(a,b);assert.equal(b,c);
 assert.equal(f.calls[0].url,'https://api.resend.com/emails');assert.deepEqual(f.calls[0].payload.to,[owner]);assert.ok(!JSON.stringify(f.calls[0].payload).includes(f.env.RESEND_API_KEY));
});
test('origens, CSRF, conteúdo, tamanho, rotas e configuração',async t=>{
 const f=await fixture(t);
 for(const Origin of ['null','https://evil.test'])assert.equal((await f.request('/api/login/request',{email:owner},{headers:{Origin}})).status,403);
 assert.equal((await f.request('/api/login/request',{email:owner},{headers:{'X-ExatasLab':''}})).status,403);
 assert.equal((await f.request('/api/login/request',{email:owner},{headers:{'Content-Type':'text/plain'}})).status,415);
 assert.equal((await f.request('/api/login/request',[])).status,400);
 assert.equal((await f.request('/api/login/request',{email:'x'.repeat(1100)})).status,413);
 assert.equal((await f.request('/api/progress',{backup:{}})).status,405); // rota existe, POST permanece proibido
 assert.equal((await f.request('/api/me?user_id=other',null,{method:'GET'})).status,403);
 const r=await f.handle(new Request(origin+'/'),f.env);assert.equal(r.status,200);assert.ok(r.headers.get('Content-Security-Policy').includes("frame-ancestors 'none'"));assert.equal(r.headers.get('Cache-Control'),'no-store');assert.ok(!(await r.text()).includes('localStorage'));
 f.env.AUTH_SECRET='short';assert.equal((await f.issue()).status,503);
});
test('limites atômicos e reabertura após janela',async t=>{
 const f=await fixture(t);const rs=await Promise.all(Array.from({length:35},()=>f.request('/api/login/verify',{email:owner,code:'00000000'})));
 assert.ok(rs.some(r=>r.status===429));const rows=await f.db.prepare('SELECT count FROM auth_limits').all();assert.ok(rows.results.every(r=>r.count<=30));
 f.advance(601);assert.equal((await f.issue()).status,202);
});
test('rollback do D1 quando criação de sessão falha',async t=>{
 const f=await fixture(t);await f.issue();await f.db.prepare("CREATE TRIGGER fail_session BEFORE INSERT ON auth_sessions BEGIN SELECT RAISE(ABORT, 'test'); END").run();
 assert.equal((await f.verify()).status,503);assert.equal((await f.db.prepare('SELECT ready FROM auth_challenges').first()).ready,1);
 await f.db.prepare('DROP TRIGGER fail_session').run();assert.equal((await f.verify()).status,200);
});
test('isolamento de usuários e sessão forjada',async t=>{
 const f=await fixture(t);await f.issue();const a=(await f.verify()).headers.get('Set-Cookie').split(';')[0];
 f.env.PILOT_EMAIL='second@example.test';await f.request('/api/login/request',{email:f.env.PILOT_EMAIL});
 const b=(await f.request('/api/login/verify',{email:f.env.PILOT_EMAIL,code:f.last()})).headers.get('Set-Cookie').split(';')[0];
 const read=async c=>(await (await f.request('/api/me',null,{method:'GET',headers:{Cookie:c}})).json()).user;
 const ua=await read(a),ub=await read(b);assert.equal(ua.email,owner);assert.equal(ub.email,'second@example.test');assert.notEqual(ua.id,ub.id);
 assert.equal((await f.request('/api/me',null,{method:'GET',headers:{Cookie:'__Host-exataslab_session='+'f'.repeat(64)}})).status,401);
 await f.request('/api/logout',{}, {headers:{Cookie:a}});assert.equal((await read(b)).email,ub.email);
});
test('Worker real no workerd local: página e API com envio desativado',async t=>{
 const mf=new Miniflare({modules:true,scriptPath:new URL('./worker.mjs',import.meta.url).pathname,compatibilityDate:'2026-07-30',d1Databases:['DB'],bindings:{APP_ORIGIN:origin,AUTH_SECRET:'b'.repeat(64),PILOT_EMAIL:owner,EMAIL_ENABLED:'false'}});
 t.after(()=>mf.dispose());const db=await mf.getD1Database('DB');
 const sql=await readFile(new URL('./migrations/0001_auth.sql',import.meta.url),'utf8');
 await db.batch(sql.replace(/--[^\n]*/g,'').split(';').map(x=>x.trim()).filter(Boolean).map(x=>db.prepare(x)));
 assert.equal((await mf.dispatchFetch(origin+'/')).status,200);
 const r=await mf.dispatchFetch(origin+'/api/login/request',{method:'POST',headers:{Origin:origin,'X-ExatasLab':'auth-pilot','Content-Type':'application/json'},body:JSON.stringify({email:owner})});
 assert.equal(r.status,202);assert.equal((await db.prepare('SELECT ready FROM auth_challenges').first()).ready,0);
});
