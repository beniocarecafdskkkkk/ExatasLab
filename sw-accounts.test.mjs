import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

test('PWA must never intercept or cache private account APIs',async()=>{
 const code=await readFile(new URL('./sw.js',import.meta.url),'utf8');
 const listeners={};
 const sandbox={self:{location:{origin:'https://example.test'},addEventListener:(type,listener)=>{listeners[type]=listener;}},URL};
 vm.runInNewContext(code,sandbox,{filename:'sw.js'});
 for(const path of ['/api/me','/api/login/request','/api/progress','/api/account','/api']){
   let called=false;
   listeners.fetch({
     request:{method:'GET',url:'https://example.test'+path,mode:'cors'},
     respondWith:()=>{called=true;}
   });
   assert.equal(called,false,'API request intercepted: '+path);
 }
 let assetIntercepted=false;
 listeners.fetch({
   request:{method:'GET',url:'https://example.test/account-client.mjs',mode:'cors'},
   respondWith:()=>{assetIntercepted=true;}
 });
 assert.equal(assetIntercepted,true,'App modules should still be handled by PWA cache policy');
});
