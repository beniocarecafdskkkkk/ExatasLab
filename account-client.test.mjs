import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createAccountClient,AccountServiceError} from './account-client.mjs';

function fixture({revision=0,snapshot=null,confirm=true,phrase=''}={}){
 const events=[],requests=[];
 const fakeSnapshot={app:'ExatasLab',schemaVersion:1,storage:{'exataslab-study-v3':{xp:100,completed:[],answers:{},earned:[]},exataslab_erros:[]}};
 const cloudSnapshot=snapshot??(revision>0?fakeSnapshot:null);
 const bridge={
   capture:()=>{events.push('capture');return fakeSnapshot;},
   inspect:()=>{events.push('inspect');return {xp:100,completed:0,answers:0,errors:0};},
   exportLocal:()=>{events.push('export');},
   exportRemote:()=>{events.push('export-remote');},
   restore:()=>{events.push('restore');}
 };
 const fakeFetch=async(url,options)=>{
   requests.push({url,options});
   if(options.method==='PUT')events.push('put');
   const path=new URL(url).pathname;
   if(path==='/api/progress'&&options.method==='GET') return new Response(JSON.stringify({revision,snapshot:cloudSnapshot}),{status:200});
   if(path==='/api/progress'&&options.method==='PUT')return new Response(JSON.stringify({revision:revision+1}),{status:200});
   if(path==='/api/me')return new Response(JSON.stringify({user:{email:'aluno@example.test'},expiresAt:99999}),{status:200});
   if(path==='/api/login/request')return new Response(JSON.stringify({message:'recebido'}),{status:202});
   if(path==='/api/login/verify'||path==='/api/logout'||path==='/api/account')return new Response(JSON.stringify({message:'ok'}),{status:200});
   return new Response('{}',{status:404});
 };
 const client=createAccountClient({origin:'https://example.test',fetcher:fakeFetch,bridge,
   confirmAction:()=>{events.push('confirm');return confirm;},
   confirmPhrase:()=>{events.push('phrase');return phrase;}});
 return {client,events,requests,bridge,fakeSnapshot};
}

test('client never makes network or local-storage changes at construction',()=>{
 const f=fixture();assert.equal(f.client.supported,true);
 assert.equal(f.requests.length,0);assert.equal(f.events.length,0);
});
test('Android appassets origin is explicitly not supported',()=>{
 const client=createAccountClient({origin:'https://appassets.androidplatform.net',fetcher:()=>{throw Error('must not run')}});
 assert.equal(client.supported,false);
});
test('session, request and verify are same-origin and avoid token exposure',async()=>{
 const f=fixture();
 await f.client.session();
 await f.client.requestCode('aluno@example.test');
 await f.client.verifyCode('aluno@example.test','12345678');
 assert.ok(f.requests.every(r=>r.url.startsWith('https://example.test/api/')));
 assert.ok(f.requests.every(r=>r.options.credentials==='same-origin'&&r.options.redirect==='error'));
 assert.equal(f.requests[2].options.body.includes('12345678'),true);
 await assert.rejects(()=>f.client.verifyCode('a@example.test','123'),AccountServiceError);
});
test('upload requires consent; existing cloud data requires explicit phrase',async()=>{
 const a=fixture({revision:0,confirm:false});
 assert.deepEqual(await a.client.upload(),{cancelled:true});
 assert.equal(a.requests.filter(x=>x.options.method==='PUT').length,0);
 const b=fixture({revision:3,phrase:'NO'});
 assert.deepEqual(await b.client.upload(),{cancelled:true});
 assert.equal(b.requests.filter(x=>x.options.method==='PUT').length,0);
 const c=fixture({revision:3,phrase:'SUBSTITUIR NUVEM'});
 assert.deepEqual(await c.client.upload(),{revision:4});
 assert.ok(c.events.includes('export-remote'),'Remote backup must be exported before overwrite');
 assert.ok(c.events.indexOf('export-remote')<c.events.indexOf('put'),'Remote backup export precedes cloud overwrite');
 const sent=JSON.parse(c.requests.find(x=>x.options.method==='PUT').options.body);
 assert.equal(sent.expectedRevision,3);
 assert.equal(sent.snapshot.storage['exataslab-study-v3'].xp,100);
});
test('restore never changes local state without prior export, phrase and unchanged revision',async()=>{
 const a=fixture({revision:2,snapshot:{},confirm:false});
 assert.deepEqual(await a.client.restore(),{cancelled:true});
 assert.equal(a.events.includes('export'),false);
 const b=fixture({revision:2,snapshot:{},phrase:'NO'});
 assert.deepEqual(await b.client.restore(),{cancelled:true});
 assert.equal(b.events.includes('export'),true);
 assert.equal(b.events.includes('restore'),false);
 const c=fixture({revision:2,snapshot:{},phrase:'RESTAURAR'});
 assert.deepEqual(await c.client.restore(),{restored:true,revision:2});
 assert.ok(c.events.indexOf('export')<c.events.indexOf('restore'));
});
test('delete account requires two explicit confirmations and never touches local backup',async()=>{
 const a=fixture({confirm:false});
 assert.deepEqual(await a.client.deleteAccount(),{cancelled:true});
 assert.equal(a.requests.length,0);
 const b=fixture({phrase:'EXCLUIR CONTA'});
 await b.client.deleteAccount();
 assert.equal(b.requests[0].options.method,'DELETE');
 assert.equal(b.events.includes('restore'),false);
});

test('exports remote backup without changing local progress',async()=>{
 const f=fixture({revision:2,snapshot:{}});
 assert.deepEqual(await f.client.exportRemote(),{exported:true,revision:2});
 assert.ok(f.events.includes('export-remote'));
 assert.equal(f.events.includes('restore'),false);
});
