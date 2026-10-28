/* ExatasLab 4.0 — laboratório de agilidade mental.
   Versão independente: não altera identificadores, pontuação ou registros das aulas.
   Dados armazenados em state.challengeRuns, validados na importação do backup. */
(() => {
 'use strict';
 const $=id=>document.getElementById(id),safe=escapeHTML;
 const STORE_REV='desafios-v1';
 const LEVELS={basico:{label:'Iniciante',max:20},medio:{label:'Intermediário',max:50},avancado:{label:'Avançado',max:100}};
 const MAX_RUNS=100;
 let mode='speed',level='basico',count=10,session=null,ticker=null;
 const rand=(min,max)=>min+Math.floor(Math.random()*(max-min+1));
 const fmt=s=>{const v=Math.max(0,Math.floor(s));return `${String(Math.floor(v/60)).padStart(2,'0')}:${String(v%60).padStart(2,'0')}`;};
 const ms=()=>performance.now();
 const isValidNumber=x=>typeof x==='number'&&Number.isFinite(x);
 const duration=()=>session?Math.max(0,ms()-session.startAt):0;
 function generateQuestion(lvl,step=0,used=new Set()){
   const scaled=lvl==='infinito'?Math.min(10,1+Math.floor(step/5)):lvl==='basico'?1:lvl==='medio'?3:6;
   const ops=scaled<=1?['+','−']:scaled<=3?['+','−','×']:['+','−','×','÷'];
   for(let tries=0;tries<50;tries++){
     const op=ops[rand(0,ops.length-1)];let a,b,answer;
     const max=scaled<=1?20:Math.min(200,12+scaled*15);
     if(op==='+'){a=rand(1,max);b=rand(1,max);answer=a+b;}
     else if(op==='−'){a=rand(1,max);b=rand(1,max);if(a<b)[a,b]=[b,a];answer=a-b;}
     else if(op==='×'){a=rand(2,Math.min(20,4+scaled*2));b=rand(2,Math.min(15,5+scaled));answer=a*b;}
     else {b=rand(2,Math.min(15,5+scaled));answer=rand(2,Math.min(15,5+scaled));a=b*answer;}
     const key=`${a}${op}${b}`;
     if(!used.has(key)){used.add(key);return {id:key,expression:`${a} ${op} ${b}`,answer,operation:op};}
   }
   const a=rand(100,999),b=rand(1,20);return {id:`${a}+${b}-${step}`,expression:`${a} + ${b}`,answer:a+b,operation:'+'};
 }
 function normalizeRuns(raw){
   if(!Array.isArray(raw))return [];
   return raw.slice(-MAX_RUNS).filter(r=>r&&r.revision===STORE_REV&&['speed','infinite'].includes(r.mode)
     &&['basico','medio','avancado','infinito'].includes(r.level)&&Number.isInteger(r.total)&&r.total>=1&&r.total<=10000
     &&Number.isInteger(r.correct)&&r.correct>=0&&r.correct<=r.total&&Number.isInteger(r.mistakes)&&r.mistakes>=0&&r.mistakes<=r.total
     &&r.correct+r.mistakes===r.total&&isValidNumber(r.elapsedMs)&&r.elapsedMs>=0&&r.elapsedMs<86400000
     &&isValidNumber(r.finishedAt)&&r.finishedAt>0&&r.finishedAt<9000000000000000
     &&(r.mode!=='speed'||[5,10,20,50].includes(r.target))
   ).map(r=>({revision:STORE_REV,mode:r.mode,level:r.level,target:r.mode==='speed'?r.target:null,total:r.total,correct:r.correct,mistakes:r.mistakes,elapsedMs:r.elapsedMs,finishedAt:r.finishedAt}));
 }
 state.challengeRuns=normalizeRuns(state.challengeRuns);
 function records(){return [...state.challengeRuns].reverse().slice(0,8).map(r=>`<tr><td>${r.mode==='speed'?'Speedrun':'Infinito'}</td><td>${r.mode==='speed'?`${r.target} · ${LEVELS[r.level]?.label||r.level}`:`${r.total} contas`}</td><td>${fmt(r.elapsedMs/1000)}</td><td>${r.correct}/${r.total}</td></tr>`).join('');}
 function bestTime(){const matches=state.challengeRuns.filter(r=>r.mode==='speed'&&r.level===level&&r.target===count&&r.correct===r.total);return matches.length?Math.min(...matches.map(r=>r.elapsedMs)):null;}
 function nav(){const el=$('mainNav');el?.insertAdjacentHTML('beforeend',`<div class="side-label">Desafios de cálculo</div><button class="nav-btn ${currentView==='desafios'?'active':''}" data-topic="desafios"><span class="nav-icon">⚡</span><span>Speedrun e Infinito</span></button>`);}
 function home(){session=null;stopTimer();const best=bestTime();$('view').innerHTML=`<div class="crumbs"><button data-topic="inicio">Início</button><span>/</span><span>Desafios</span></div><div class="eyebrow">Treino de agilidade mental</div><h1>⚡ Desafios de cálculo</h1><p class="lead">Resolva contas, acompanhe seu tempo e observe sua evolução. A precisão é tão importante quanto a velocidade.</p><section class="ex-speed-card"><h2>Escolha o desafio</h2><div class="ex-speed-modes"><button class="ex-speed-mode ${mode==='speed'?'selected':''}" type="button" data-d4-mode="speed"><strong>⏱ Speedrun</strong><small>Quantidade definida de contas, com tempo total e média por resposta.</small></button><button class="ex-speed-mode ${mode==='infinite'?'selected':''}" type="button" data-d4-mode="infinite"><strong>∞ Desafio Infinito</strong><small>Resolva o máximo possível; a dificuldade aumenta a cada 5 contas.</small></button></div>${mode==='speed'?`<div class="ex-speed-config"><label for="d4-level">Dificuldade<select id="d4-level"><option value="basico" ${level==='basico'?'selected':''}>Iniciante · soma e subtração</option><option value="medio" ${level==='medio'?'selected':''}>Intermediário · inclui multiplicação</option><option value="avancado" ${level==='avancado'?'selected':''}>Avançado · inclui divisão exata</option></select></label><label for="d4-count">Número de contas<select id="d4-count">${[5,10,20,50].map(n=>`<option value="${n}" ${count===n?'selected':''}>${n} contas</option>`).join('')}</select></label></div><p class="muted small">${best===null?'Ainda não há recorde perfeito nesta configuração.':`Melhor tempo sem erros: ${fmt(best/1000)}`}</p>`:`<p class="muted small">No modo Infinito, você pode encerrar quando quiser. Os erros reiniciam sua sequência de acertos, mas não encerram a partida.</p>`}<button class="btn primary" type="button" data-d4-start="1">▶ Iniciar desafio</button></section><section class="ex-speed-card"><h2>Últimas partidas</h2>${state.challengeRuns.length?`<div class="ex-speed-table"><table><thead><tr><th>Modo</th><th>Desafio</th><th>Tempo</th><th>Acertos</th></tr></thead><tbody>${records()}</tbody></table></div>`:'<p class="muted">Seu histórico aparecerá após finalizar a primeira partida.</p>'}</section><p class="muted small">Seu histórico é salvo somente neste navegador e incluído no backup JSON. Partidas abandonadas não contam como recorde.</p>`;}
 function start(){if(session)return;const startAt=ms(),used=new Set(),q=generateQuestion(mode==='speed'?level:'infinito',0,used);session={mode,level:mode==='speed'?level:'infinito',target:mode==='speed'?count:null,startAt,questionAt:startAt,questions:[q],results:[],streak:0,bestStreak:0,used};renderPlay();ticker=setInterval(updateClock,120);}
 function updateClock(){if(session&&currentView==='desafios'){const out=$('d4-clock');if(out)out.textContent=fmt(duration()/1000);}}
 function stopTimer(){if(ticker!==null){clearInterval(ticker);ticker=null;}}
 function renderPlay(message=''){
   if(!session)return;const q=session.questions.at(-1),index=session.results.length+1,accuracy=session.results.length?Math.round(session.results.filter(r=>r.correct).length/session.results.length*100):100;
   $('view').innerHTML=`<div class="crumbs"><button data-topic="inicio">Início</button><span>/</span><button data-d4-home="1">Desafios</button><span>/</span><span>${session.mode==='speed'?'Speedrun':'Infinito'}</span></div><section class="ex-speed-card ex-speed-live"><div class="ex-speed-meta"><span>${session.mode==='speed'?`Questão ${index} de ${session.target}`:`Questão ${index} · nível ${Math.min(10,1+Math.floor((index-1)/5))}`}</span><strong aria-live="off">⏱ <span id="d4-clock">${fmt(duration()/1000)}</span></strong></div>${session.target?`<div class="rail-meter"><span style="width:${100*session.results.length/session.target}%"></span></div>`:''}<div class="ex-speed-equation" aria-label="Conta atual">${safe(q.expression)} = ?</div><form id="d4-form"><label for="d4-answer">Sua resposta</label><input id="d4-answer" type="text" inputmode="numeric" pattern="-?[0-9]+" autocomplete="off" aria-label="Resultado da conta" required placeholder="Digite o resultado"><button class="btn primary" type="submit">Confirmar ↵</button></form>${message?`<div class="ex-speed-feedback" role="status">${safe(message)}</div>`:''}<div class="ex-speed-meta"><span>✅ Sequência: ${session.streak}</span><span>🎯 Precisão: ${accuracy}%</span></div><button type="button" class="btn" data-d4-stop="1">${session.mode==='speed'?'Abandonar partida':'Encerrar e ver resultado'}</button></section>`;
   $('d4-answer')?.focus({preventScroll:true});
 }
 function recordDaily(correct){const key=window.__exataslabLearning?.dayKey?.()||new Date().toLocaleDateString('sv-SE');const hist=state.dailyHistory&&typeof state.dailyHistory==='object'?state.dailyHistory:{};const row=hist[key]||{quiz:0,quizRight:0,practice:0,practiceRight:0,reading:0,readingQuestions:0,readingRight:0};row.practice=Math.min(10000,(row.practice||0)+1);if(correct)row.practiceRight=Math.min(10000,(row.practiceRight||0)+1);hist[key]=row;state.dailyHistory=hist;}
 function reply(value){
   if(!session||currentView!=='desafios')return;
   const trimmed=String(value).trim();if(!/^-?\d{1,9}$/.test(trimmed)){showToast('Digite um número inteiro válido.');return;}
   const result=Number(trimmed);if(!Number.isSafeInteger(result))return;
   const now=ms(),q=session.questions.at(-1),correct=result===q.answer;
   session.results.push({id:q.id,expression:q.expression,expected:q.answer,answer:result,correct,elapsedMs:Math.max(0,now-session.questionAt)});
   recordDaily(correct);session.streak=correct?session.streak+1:0;session.bestStreak=Math.max(session.bestStreak,session.streak);
   if(session.target&&session.results.length===session.target){finish(now);return;}
   const msg=correct?'Correto! Continue.':`Resposta anterior: ${q.expression} = ${q.answer}. Continue treinando.`;
   const next=generateQuestion(session.mode==='speed'?session.level:'infinito',session.results.length,session.used);
   session.questions.push(next);session.questionAt=now;saveState();renderPlay(msg);
 }
 function finish(now=ms()){
   if(!session)return;stopTimer();const run=session,correct=run.results.filter(r=>r.correct).length;
   const entry={revision:STORE_REV,mode:run.mode,level:run.level,target:run.target,total:run.results.length,correct,mistakes:run.results.length-correct,elapsedMs:Math.max(0,now-run.startAt),finishedAt:Date.now()};
   if(run.results.length){state.challengeRuns=normalizeRuns([...state.challengeRuns,entry]);saveState();}
   session=null;
   const avg=run.results.length?entry.elapsedMs/run.results.length/1000:0;
   const perfect=run.results.length&&correct===run.results.length;
   const perf=`<div class="ex-speed-kpis"><div><strong>${fmt(entry.elapsedMs/1000)}</strong><span>Tempo total</span></div><div><strong>${avg.toFixed(1).replace('.',',')} s</strong><span>Média por conta</span></div><div><strong>${correct}/${run.results.length}</strong><span>Acertos</span></div><div><strong>${run.results.length?Math.round(100*correct/run.results.length):0}%</strong><span>Precisão</span></div></div>`;
   $('view').innerHTML=`<div class="crumbs"><button data-d4-home="1">Desafios</button><span>/</span><span>Resultado</span></div><div class="eyebrow">${run.mode==='speed'?'Speedrun':'Desafio Infinito'}</div><h1>🏁 Seu desempenho</h1><p class="lead">${run.mode==='speed'?(perfect?'Parabéns! Partida sem erros — válida para o recorde de tempo.':'O tempo foi registrado para comparação, mas o recorde de Speedrun exige 100% de acertos.'):`Maior sequência de acertos: ${run.bestStreak}. Volte quando quiser para tentar superá-la.`}</p>${perf}<section class="ex-speed-card"><h2>Revisão das contas</h2><div class="ex-speed-review">${run.results.map((r,i)=>`<div><span>${r.correct?'✓':'✕'} ${i+1}. ${safe(r.expression)} = ${r.expected}${r.correct?'':` · você respondeu ${r.answer}`}</span><span>${(r.elapsedMs/1000).toFixed(1).replace('.',',')} s</span></div>`).join('')}</div></section><button class="btn primary" data-d4-home="1">← Voltar aos desafios</button>`;
 }
 const oldNav=renderNav;renderNav=function(){oldNav();nav();};
 const oldApp=renderApp;renderApp=function(){if(currentView==='desafios'){renderNav();renderStats();if(session)renderPlay();else home();document.body.classList.remove('sidebar-open');$('menuToggle').setAttribute('aria-expanded','false');}else oldApp();};
 const oldNavigate=navigate;navigate=function(id){if(id==='desafios'){currentView='desafios';searchTerm='';$('searchInput').value='';renderApp();window.scrollTo({top:0,behavior:'smooth'});$('view').focus({preventScroll:true});}else{if(session){session=null;stopTimer();}oldNavigate(id);}};
 const oldValidate=elValidateBackup;elValidateBackup=function(raw){const result=oldValidate(raw);result.newState.challengeRuns=normalizeRuns(raw.storage?.[STORAGE_KEY]?.challengeRuns);return result;};
 document.addEventListener('click',event=>{
   const modeButton=event.target.closest('[data-d4-mode]');if(modeButton){mode=modeButton.dataset.d4Mode;home();return;}
   if(event.target.closest('[data-d4-start]')){level=$('d4-level')?.value||level;count=Number($('d4-count')?.value||count);start();return;}
   if(event.target.closest('[data-d4-home]')){session=null;stopTimer();navigate('desafios');return;}
   if(event.target.closest('[data-d4-stop]')){if(session){if(session.mode==='infinite'&&session.results.length)finish();else{session=null;stopTimer();home();}}return;}
 });
 document.addEventListener('change',event=>{if(event.target?.id==='d4-level'){level=event.target.value;home();}if(event.target?.id==='d4-count'){count=Number(event.target.value);home();}});
 document.addEventListener('submit',event=>{if(event.target?.id!=='d4-form')return;event.preventDefault();const input=$('d4-answer');if(input)reply(input.value);});
 document.addEventListener('visibilitychange',()=>{if(session&&!document.hidden)updateClock();});
 const style=document.createElement('style');style.id='exataslab-desafios-4';style.textContent=`
 .ex-speed-card{background:var(--panel);border:1px solid var(--border);border-radius:18px;padding:clamp(16px,3vw,28px);margin:22px 0;max-width:100%;overflow:hidden}.ex-speed-card h2{font-size:1.15rem;margin:0 0 16px}.ex-speed-modes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.ex-speed-mode{background:var(--panel-2);color:var(--text);padding:16px;border:1px solid var(--border);border-radius:12px;text-align:left;display:grid;gap:7px;cursor:pointer}.ex-speed-mode small{color:var(--muted);line-height:1.5}.ex-speed-mode.selected{border:2px solid var(--accent)}.ex-speed-config{display:flex;flex-wrap:wrap;gap:15px;margin:18px 0}.ex-speed-config label{display:grid;gap:6px;flex:1 1 180px;font-size:.85rem}.ex-speed-config select,#d4-answer{width:100%;background:var(--panel-2);color:var(--text);border:1px solid var(--border);border-radius:10px;padding:12px;font:inherit}.ex-speed-equation{font-weight:800;font-size:clamp(1.85rem,7vw,3.2rem);text-align:center;margin:48px 0;letter-spacing:.02em}.ex-speed-meta{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;font-size:.9rem;margin:10px 0}.ex-speed-live{max-width:720px}.ex-speed-live form{display:flex;gap:12px;align-items:end;flex-wrap:wrap;margin-bottom:18px}.ex-speed-live form label{width:100%;font-size:.83rem;color:var(--muted)}.ex-speed-live form input{flex:1 1 180px;max-width:280px}.ex-speed-feedback{margin:10px 0;padding:11px;background:var(--panel-2);border-radius:10px;font-size:.9rem}.ex-speed-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:16px 0}.ex-speed-kpis>div{background:var(--panel);border:1px solid var(--border);padding:16px;border-radius:14px;display:grid;gap:6px;min-width:0}.ex-speed-kpis strong{font-size:1.5rem}.ex-speed-kpis span{font-size:.78rem;color:var(--muted)}.ex-speed-review>div{display:flex;justify-content:space-between;gap:12px;padding:11px 0;border-bottom:1px solid var(--border);font-size:.9rem}.ex-speed-review>div span:last-child{white-space:nowrap;color:var(--muted)}.ex-speed-table{overflow-x:auto}.ex-speed-table table{width:100%;border-collapse:collapse;text-align:left}.ex-speed-table td,.ex-speed-table th{padding:9px;border-bottom:1px solid var(--border);font-size:.83rem} @media(max-width:660px){.ex-speed-modes{grid-template-columns:1fr}.ex-speed-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}.ex-speed-equation{margin:30px 0}}
 `;document.head.appendChild(style);
 window.__exataslabChallenges={normalizeRuns,generateQuestion,getRuns:()=>state.challengeRuns.slice(),getSession:()=>session,finish};saveState();renderApp();
})();