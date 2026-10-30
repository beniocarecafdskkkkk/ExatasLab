import {test} from 'node:test';
import assert from 'node:assert/strict';
import {handleProgress} from './progress-api.mjs';

const origin='https://auth.example.test';
const snapshot=()=>({app:'ExatasLab',schemaVersion:1,storage:{'exataslab-study-v3':{xp:10,completed:[],answers:{},earned:[]},exataslab_erros:[]}});
class MemoryDB {
  rows=new Map();
  prepare(sql) {return {bind:(...args)=>({first:async()=>{
    if(sql.startsWith('SELECT revision,snapshot_json')) {
      const x=this.rows.get(args[0]);return x?{...x}:null;
    }
    if(sql.startsWith('SELECT revision')){
      const x=this.rows.get(args[0]);return x?{revision:x.revision}:null;
    }
    if(sql.startsWith('INSERT')){
      const [userId,snapshot_json,updated_at]=args;
      if(this.rows.has(userId))return null;
      this.rows.set(userId,{revision:1,snapshot_json,updated_at});return {revision:1};
    }
    if(sql.startsWith('UPDATE')){
      const [snapshot_json,updated_at,userId,expected]=args;
      const current=this.rows.get(userId);
      if(!current||current.revision!==expected)return null;
      const revision=current.revision+1;
      this.rows.set(userId,{revision,snapshot_json,updated_at});return {revision};
    }
    throw Error('Unexpected SQL: '+sql);
  }})};}
}
async function call(db,userId,method,body,headers={}){
 const request=new Request(origin+'/api/progress',{method,
   headers:method==='PUT'?{'Content-Type':'application/json',...headers}:headers,
   ...(method==='PUT'?{body:typeof body==='string'?body:JSON.stringify(body)}:{})});
 const response=await handleProgress({request,db,userId,now:100,
   respond:(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{'Cache-Control':'no-store','Content-Type':'application/json'}})});
 return {status:response.status,body:await response.json()};
}
test('GET initially returns no snapshot without creating a row',async()=>{
 const db=new MemoryDB();const r=await call(db,'alice','GET');
 assert.deepEqual(r.body,{revision:0,snapshot:null,updatedAt:null});assert.equal(db.rows.size,0);
});
test('PUT creates a version, GET retrieves it, and concurrent stale PUT gets 409',async()=>{
 const db=new MemoryDB();const data=snapshot();
 const [a,b]=await Promise.all([
   call(db,'alice','PUT',{expectedRevision:0,snapshot:data}),
   call(db,'alice','PUT',{expectedRevision:0,snapshot:data})
 ]);
 assert.deepEqual([a.status,b.status].sort(),[200,409]);
 assert.equal((await call(db,'alice','GET')).body.revision,1);
 const update=await call(db,'alice','PUT',{expectedRevision:1,snapshot:data});assert.equal(update.body.revision,2);
 const stale=await call(db,'alice','PUT',{expectedRevision:1,snapshot:data});
 assert.equal(stale.status,409);assert.equal(stale.body.currentRevision,2);
});
test('never reads or overwrites the other student account',async()=>{
 const db=new MemoryDB();
 await call(db,'alice','PUT',{expectedRevision:0,snapshot:snapshot()});
 assert.equal((await call(db,'bob','GET')).body.snapshot,null);
 assert.equal((await call(db,'bob','PUT',{expectedRevision:1,snapshot:snapshot()})).status,409);
 assert.equal((await call(db,'bob','PUT',{expectedRevision:0,snapshot:snapshot()})).status,200);
 assert.equal(db.rows.size,2);
});
test('invalid payload, wrong content-type and oversized input are rejected',async()=>{
 const db=new MemoryDB();
 assert.equal((await call(db,'alice','PUT',{expectedRevision:0,snapshot:{}})).status,400);
 assert.equal((await call(db,'alice','PUT','{bad-json')).status,400);
 assert.equal((await call(db,'alice','PUT',{expectedRevision:0,snapshot:snapshot()},{'Content-Type':'text/plain'})).status,415);
 const big='x'.repeat(270000);
 assert.equal((await call(db,'alice','PUT',big)).status,413);
 assert.equal(db.rows.size,0);
});
