import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

test('PWA never intercepts or caches account API data',async()=>{
 const code=await readFile(new URL('./sw.js',import.meta.url),'utf8');
 const listeners={};const cached=[];
 const response={ok:true,clone(){return this;}};
 const sandbox={
   self:{location:{origin:'https://example.test'},addEventListener:(type,listener)=>{listeners[type]=listener;}},
   URL,
   fetch:async()=>response,
   caches:{
     match:async()=>null,
     open:async()=>({put:async(key)=>{cached.push(key);}}),
     keys:async()=>[]
   }
 };
 vm.runInNewContext(code,sandbox,{filename:'sw.js'});
 for(const path of ['/api','/api/me','/api/login/request','/api/progress','/api/account']){
   let intercepted=false;
   listeners.fetch({
     request:{method:'GET',url:'https://example.test'+path,mode:'cors'},
     respondWith:()=>{intercepted=true;}
   });
   assert.equal(intercepted,false,'Private API was intercepted: '+path);
 }
 assert.equal(cached.length,0,'A private API request was cached');
 let pending=null;
 const request={method:'GET',url:'https://example.test/account-client.mjs',mode:'cors'};
 listeners.fetch({request,respondWith:promise=>{pending=promise;}});
 assert.ok(pending,'A static module should use the cache policy');
 assert.equal(await pending,response);
 assert.equal(cached.length,1,'Static module should be cached');
});
