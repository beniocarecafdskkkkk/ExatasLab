/* Teste de Sabedoria: acesso livre, avaliação e bônus únicos por nível. */
(function(root){
'use strict';
const LEVELS=['iniciante','intermediario','avancado'];
function shuffle(list,rng=Math.random){const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function select(groups,rng=Math.random){const buckets=shuffle(groups.map(g=>shuffle(g,rng)),rng),out=[];while(out.length<30&&buckets.some(b=>b.length)){for(const b of buckets){if(b.length&&out.length<30)out.push(b.pop());}}if(out.length!==30||new Set(out).size!==30)throw Error('São necessárias 30 questões diferentes.');return shuffle(out,rng);}
function score(ids,answers,bank){return ids.reduce((n,id)=>n+(answers[id]===bank.get(id)?.correct?1:0),0);}
function reward(record,complete){let xp=0;if(record.passed&&!record.passPaid){record.passPaid=true;xp+=100;}if(record.passed&&complete&&!record.coursePaid){record.coursePaid=true;xp+=300;}return xp;}
root.ExatasWisdom={select,score,reward};
if(typeof document==='undefined')return;
const titles={iniciante:'Iniciante',intermediario:'Intermediário',avancado:'Avançado'};
const nav=root.__exataslabNavigation4, safe=v=>escapeHTML(String(v)), $=id=>document.getElementById(id);
const AREAS=['matematica4','fisica4'],areaTitles={matematica4:'Matemática',fisica4:'Física'};let activeArea='matematica4',activeLevel='iniciante';
const modules=AREAS.flatMap(area=>LEVELS.flatMap(level=>nav.categoryEntries(area,level).map(entry=>{
 const topic=TOPICS.find(t=>t.id===entry.id),extra=root.__exataslabExtra?.modules.find(m=>m.id===entry.extra);
 return {area,level,id:topic?.id||extra.id,title:entry.title,extra:!topic,questions:topic?topic.quiz.map(q=>({id:q.id,prompt:q.q,options:q.options,correct:q.correct,why:q.why})):extra.questions.map((q,i)=>({id:`extra:${extra.id}:${i}`,prompt:q.q,options:q.a,correct:q.c,why:q.why}))};
})));
const bank=new Map(modules.flatMap(m=>m.questions.map(q=>[q.id,{...q,module:m.id,area:m.area,level:m.level,title:m.title}])));
function normalizeArea(raw,area){const out={revision:1,records:{},session:null};if(!raw||raw.revision!==1)return out;
 for(const level of LEVELS){const r=raw.records?.[level];if(r&&Number.isInteger(r.best)&&r.best>=0&&r.best<=30){const passed=r.best>=24;out.records[level]={best:r.best,passed,passPaid:passed&&r.passPaid===true,coursePaid:passed&&r.coursePaid===true};}}
 const s=raw.session;if(s&&LEVELS.includes(s.level)&&Array.isArray(s.ids)&&s.ids.length===30&&new Set(s.ids).size===30&&s.ids.every(id=>bank.get(id)?.level===s.level&&bank.get(id)?.area===area)){
 const answers={};for(const id of s.ids){const v=s.answers?.[id];if(Number.isInteger(v)&&v>=0&&v<bank.get(id).options.length)answers[id]=v;}
 out.session={level:s.level,ids:s.ids,answers,index:Number.isInteger(s.index)?Math.max(0,Math.min(29,s.index)):0,finished:s.finished===true&&Object.keys(answers).length===30};}
 return out;
}
function normalize(raw){return {revision:2,areas:Object.fromEntries(AREAS.map(area=>[area,normalizeArea(raw?.revision===2?raw.areas?.[area]:area==='matematica4'?raw:null,area)]))};}
state.wisdom=normalize(state.wisdom);
const data=(area=activeArea)=>(state.wisdom||(state.wisdom=normalize(null))).areas[area];
function complete(m){return m.extra?m.questions.every((q,i)=>Number.isInteger(state.extraAnswers?.[m.id]?.['q'+i]?.choice)):state.completed.includes(m.id)&&m.questions.every((q,i)=>Number.isInteger(state.answers?.[m.id]?.[i]?.choice));}
function grant(){let xp=0;for(const area of AREAS)for(const level of LEVELS){const r=data(area).records[level],ms=modules.filter(m=>m.area===area&&m.level===level);if(r)xp+=reward(r,ms.length>0&&ms.every(complete));}if(xp){state.xp+=xp;saveState();}return xp;}
function render(){grant();renderStats();const s=data().session;
 let body=`<button class="btn" data-topic="${activeArea}">← Voltar para ${areaTitles[activeArea]}</button><h1>Teste de Sabedoria · ${areaTitles[activeArea]}</h1><p> 30 questões · aprovação com 24 acertos (80%). Todas as dificuldades continuam livres.</p><p>Primeira aprovação: 100 XP. Concluir todos os módulos do nível e passar: mais 300 XP, uma única vez. Responda todas as questões das trilhas e marque-as como estudadas; nos complementos, responda todas as questões.</p>`;
 if(!s){body+=[activeLevel].map(level=>{const ms=modules.filter(m=>m.area===activeArea&&m.level===level),count=ms.reduce((n,m)=>n+m.questions.length,0),r=data().records[level];return `<section class="study-card"><h2>${titles[level]}</h2><p>${ms.filter(complete).length}/${ms.length} módulos concluídos · ${r?`Melhor resultado: ${r.best}/30`:'Ainda não avaliado'}</p><p>${r?.coursePaid?'Bônus completo recebido.':r?.passed?'Aprovado! Conclua os módulos para receber o bônus completo.':'Faça o teste quando quiser.'}</p><ul>${ms.map(m=>`<li>${safe(m.title)} — ${complete(m)?'concluído':'pendente'}</li>`).join('')}</ul><button class="btn primary" data-wisdom="start" data-level="${level}" ${count<30?'disabled':''}>${count<30?'Banco insuficiente para 30 questões':'Começar teste'}</button></section>`;}).join('');}
 else if(s.finished){const n=score(s.ids,s.answers,bank);body+=`<h2>${n}/30 — ${n>=24?'Aprovado!':'Continue praticando'}</h2><p>${n>=24?'Seu resultado foi registrado.':'Revise as resoluções e tente novamente. Não há perda de XP.'}</p><button class="btn" data-wisdom="close">Voltar aos níveis / nova tentativa</button>`;body+=s.ids.map((id,i)=>{const q=bank.get(id),right=s.answers[id]===q.correct;return `<details class="study-card"><summary>${i+1}. ${right?'Correta':'Revisar'} · ${safe(q.title)}</summary><p>${safe(q.prompt)}</p><p>Sua resposta: ${safe(q.options[s.answers[id]])}</p><p>Resposta correta: ${safe(q.options[q.correct])}</p><p>${safe(q.why)}</p></details>`;}).join('');}
 else{const q=bank.get(s.ids[s.index]),chosen=s.answers[q.id],answered=Object.keys(s.answers).length;body+=`<h2>${titles[s.level]} · Questão ${s.index+1}/30</h2><p>${answered}/30 respondidas · ${safe(q.title)}</p><section class="study-card"><p>${safe(q.prompt)}</p><div class="wisdom-options">${q.options.map((v,i)=>`<button class="btn" aria-pressed="${chosen===i}" data-wisdom="answer" data-choice="${i}">${'ABCD'[i]}. ${safe(v)}</button>`).join('')}</div></section><div class="ex-study-pages"><button class="btn" data-wisdom="prev" ${s.index===0?'disabled':''}>Anterior</button><button class="btn" data-wisdom="next" ${s.index===29?'disabled':''}>Próxima</button><button class="btn primary" data-wisdom="finish" ${answered!==30?'disabled':''}>Finalizar teste</button></div><p>Você pode alterar as respostas antes de finalizar. O teste fica salvo ao sair.</p><button class="btn" data-topic="${activeArea}">Pausar e estudar</button>`;}
 $('view').innerHTML=body;renderMath();
}
const oldApp=renderApp;renderApp=function(){grant();if(currentView==='sabedoria4'){renderNav();render();}else oldApp();};
const oldNavigate=navigate;navigate=function(id){const parts=id.split(':');if(parts[0]!=='sabedoria4')return oldNavigate(id);if(AREAS.includes(parts[1]))activeArea=parts[1];if(LEVELS.includes(parts[2]))activeLevel=parts[2];currentView='sabedoria4';renderApp();document.body.classList.remove('sidebar-open');$('menuToggle')?.setAttribute('aria-expanded','false');$('view').focus({preventScroll:true});};
const oldValidate=elValidateBackup;elValidateBackup=function(value){const result=oldValidate(value);result.newState.wisdom=normalize(value.storage?.[STORAGE_KEY]?.wisdom);return result;};
document.addEventListener('click',event=>{const b=event.target.closest('[data-wisdom]');if(!b||b.disabled)return;const action=b.dataset.wisdom,s=data().session;
 if(action==='start'&&!s&&LEVELS.includes(b.dataset.level)){const level=b.dataset.level;try{data().session={level,ids:select(modules.filter(m=>m.area===activeArea&&m.level===level).map(m=>m.questions.map(q=>q.id))),answers:{},index:0,finished:false};}catch(e){showToast(e.message);return;}}
 else if(action==='close'&&s?.finished)data().session=null;
 else if(s&&!s.finished){if(action==='answer'){const v=Number(b.dataset.choice),q=bank.get(s.ids[s.index]);if(Number.isInteger(v)&&v>=0&&v<q.options.length)s.answers[q.id]=v;}
 else if(action==='prev')s.index=Math.max(0,s.index-1);else if(action==='next')s.index=Math.min(29,s.index+1);
 else if(action==='finish'&&Object.keys(s.answers).length===30){s.finished=true;const n=score(s.ids,s.answers,bank),r=data().records[s.level]||{best:0,passed:false,passPaid:false,coursePaid:false};r.best=Math.max(r.best,n);r.passed=r.best>=24;data().records[s.level]=r;grant();}}
 saveState();render();
});
const style=document.createElement('style');style.textContent='.wisdom-card{border:2px solid #d4a83e!important;box-shadow:0 0 16px #d4a83e33;margin-top:18px;background:linear-gradient(120deg,#d4a83e18,transparent),var(--panel)!important}.wisdom-card:focus-visible{outline:3px solid var(--accent);outline-offset:4px}.wisdom-badge{font-weight:800;letter-spacing:.08em}.wisdom-card .ex4-link-body{min-width:0}.wisdom-card strong{white-space:normal}.wisdom-options{display:grid;gap:10px}.wisdom-options button{white-space:normal;text-align:left;min-height:48px}.wisdom-options [aria-pressed=true]{border:2px solid var(--accent);font-weight:bold}';document.head.append(style);
root.ExatasWisdom.card=(area,level)=>{const ms=modules.filter(m=>m.area===area&&m.level===level),available=ms.reduce((n,m)=>n+m.questions.length,0)>=30;return `<button type="button" class="ex4-link wisdom-card" data-topic="sabedoria4:${area}:${level}"><span class="ex4-link-icon" aria-hidden="true">🏆</span><span class="ex4-link-body"><small class="wisdom-badge">DESAFIO DO NÍVEL</small><strong>Teste de Sabedoria · ${areaTitles[area]}</strong><small>${titles[level]} · ${available?'30 questões · meta de 80% · até 400 XP':'Em preparação: banco de questões insuficiente'}</small></span><span aria-hidden="true">✦</span></button>`;};
root.ExatasWisdom.normalize=normalize;saveState();renderApp();
})(typeof window==='undefined'?globalThis:window);
