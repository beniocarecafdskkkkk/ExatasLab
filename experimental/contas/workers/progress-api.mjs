import {SNAPSHOT_MAX_BYTES, validateProgressWrite, ProgressValidationError} from './progress-contract.mjs';

const MAX_REQUEST_BYTES = SNAPSHOT_MAX_BYTES + 4096;

async function parseBoundedJson(request) {
  if (request.headers.get('Content-Type')?.split(';')[0].trim() !== 'application/json') {
    return {error:'Envie JSON.',status:415};
  }
  if (!request.body) return {error:'JSON inválido.',status:400};
  const reader=request.body.getReader();
  const chunks=[];let total=0;
  try {
    while(true) {
      const {done,value}=await reader.read();if(done)break;
      total+=value.byteLength;
      if (total>MAX_REQUEST_BYTES) {await reader.cancel();return {error:'Backup muito grande.',status:413};}
      chunks.push(value);
    }
    const buffer=new Uint8Array(total);let offset=0;
    for(const chunk of chunks){buffer.set(chunk,offset);offset+=chunk.byteLength;}
    const data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(buffer));
    return {data};
  } catch {return {error:'JSON inválido.',status:400};}
}

/**
 * This handler is only callable AFTER the Worker has validated a live server-side
 * session and has derived userId from that session. No client-provided user IDs.
 */
export async function handleProgress({request,db,userId,now,respond}) {
  const stmt=(sql,...args)=>db.prepare(sql).bind(...args);
  if (request.method==='GET') {
    const row=await stmt('SELECT revision,snapshot_json,updated_at FROM auth_progress WHERE user_id=?',userId).first();
    return respond(row?{revision:row.revision,snapshot:JSON.parse(row.snapshot_json),updatedAt:row.updated_at}:{revision:0,snapshot:null,updatedAt:null});
  }
  const parsed=await parseBoundedJson(request);
  if(parsed.error)return respond({message:parsed.error},parsed.status);
  let expectedRevision,serialized;
  try {({expectedRevision,serialized}=validateProgressWrite(parsed.data));}
  catch(e) {
    if (e instanceof ProgressValidationError) return respond({message:e.message},400);
    throw e;
  }
  const row=expectedRevision===0
    ?await stmt('INSERT INTO auth_progress(user_id,revision,snapshot_json,updated_at) VALUES(?,1,?,?) ON CONFLICT(user_id) DO NOTHING RETURNING revision',userId,serialized,now).first()
    :await stmt('UPDATE auth_progress SET revision=revision+1,snapshot_json=?,updated_at=? WHERE user_id=? AND revision=? RETURNING revision',serialized,now,userId,expectedRevision).first();
  if (row) return respond({revision:row.revision,updatedAt:now});
  const current=await stmt('SELECT revision FROM auth_progress WHERE user_id=?',userId).first();
  return respond({message:'Existe progresso mais recente na conta. Compare as versões antes de salvar.',currentRevision:current?.revision??0},409);
}
