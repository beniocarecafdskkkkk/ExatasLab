/* ExatasLab 4.0 — catálogo unificado e revisão das questões complementares.
   Adaptador NÃO reescreve os IDs dos 325 itens antigos.
   Questões complementares incorretas podem ser revisitadas com repetição espaçada. */
(() => {
  'use strict';
  const $=id=>document.getElementById(id),safe=escapeHTML,DAY=86400000,REV='revisao-extra-v1';
  const legacy=TOPICS.flatMap(t=>t.quiz.map((q,i)=>({id:q.id,source:'trilhas',topicId:t.id,area:t.area,kind:'multipla-escolha',index:i,label:t.title,prompt:q.q,options:q.options,correct:q.correct,explanation:q.why})));
  const modules=window.__exataslabExtra?.modules||[];
  const extras=modules.flatMap(mod=>mod.questions.map((q,i)=>({id:`extra:${mod.id}:${i}`,source:'complementos',topicId:mod.id,area:mod.area,kind:'multipla-escolha',index:i,label:mod.title,prompt:q.q,options:q.a,correct:q.c,explanation:q.why})));
  const graphs=(window.__exataslabGraphLab?.questions||[]).map(q=>({id:`graph:${q.id}`,source:'graficos',topicId:'graficos',area:'mat',kind:'grafico',label:'Laboratório de gráficos',prompt:q.expr,options:q.options,correct:q.correct,explanation:q.why}));
  const chapters=(window.__exataslabLiterature?.books||[]).flatMap(book=>book.questions.map(q=>({id:`reading:${book.id}:${q.id}`,source:'leitura',topicId:book.id,area:book.area,kind:'interpretacao',label:book.title,prompt:q.q,options:q.options,correct:q.correct,explanation:q.why})));
  const BANK=[...legacy,...extras,...graphs,...chapters];
  const IDs=new Set(BANK.map(q=>q.id));
  if(IDs.size!==BANK.length)console.error('ExatasLab: identificadores duplicados no catálogo unificado.');
  const extraById=new Map(extras.map(q=>[q.id,q]));
  function normalizeReviews(raw){const out={};if(!raw||typeof raw!=='object'||Array.isArray(raw))return out;
    for(const [id,rec] of Object.entries(raw))if(extraById.has(id)&&rec&&rec.revision===REV&&Number.isInteger(rec.stage)&&rec.stage>=0&&rec.stage<=4&&Number.isFinite(rec.nextAt)&&rec.nextAt>=0&&rec.nextAt<9000000000000000)out[id]={revision:REV,stage:rec.stage,nextAt:rec.nextAt};
    return out;
  }
  state.extraReviews=normalizeReviews(state.extraReviews);
  const isWrong=q=>state.extraAnswers?.[q.topicId]?.['q'+q.index]?.correct===false;
  function whenDue(q){if(!isWrong(q))return null;return state.extraReviews?.[q.id]?.nextAt??0;}
  function due(){return extras.filter(q=>whenDue(q)!==null&&whenDue(q)<=Date.now());}
  const safeDate=t=>new Date(t).toLocaleDateString('pt-BR');
  let latest=null;
  function nav(){ $('mainNav')?.insertAdjacentHTML('beforeend',`<div class="side-label">Aprender com os erros</div><button class="nav-btn ${currentView==='revisao4'?'active':''}" data-topic="revisao4"><span class="nav-icon">🧠</span><span>Revisão complementar</span></button>`); }
  function render(){const available=due(),missed=extras.filter(isWrong),future=missed.filter(q=>whenDue(q)>Date.now());
    $('view').innerHTML=`<div class="crumbs"><button data-topic="inicio">Início</button><span>/</span><span>Revisão complementar</span></div><div class="eyebrow">Questões conectadas · Fundação 4.0</div><h1>🧠 Revisão complementar</h1><p class="lead">As questões erradas em Estatística, Matemática Financeira, Hidrostática e Gravitação são reunidas aqui. Ao acertar na revisão, o próximo encontro fica mais distante; ao errar, você revê a explicação e tenta novamente no dia seguinte.</p><div class="ex-int-stats"><span><strong>${legacy.length}</strong> questões das trilhas preservadas</span><span><strong>${extras.length}</strong> questões complementares</span><span><strong>${graphs.length}</strong> questões gráficas</span><span><strong>${chapters.length}</strong> questões do livro original</span></div><p><strong>${available.length}</strong> questões complementares para revisar agora · ${future.length} agendadas para outro dia.</p>${latest?`<div class="ex-int-feedback ${latest.correct?'good':'bad'}" role="status"><strong>${latest.correct?'Correto!':'Ainda não.'}</strong> ${safe(latest.why)} <span>${latest.correct?'A próxima revisão foi agendada.':'Você poderá refazer esta questão amanhã.'}</span></div>`:''}${available.length?available.slice(0,5).map(q=>`<section class="ex-int-question" id="int-${safe(q.id)}"><span class="eyebrow">${safe(q.label)}</span><h2>${safe(q.prompt)}</h2><div class="ex-int-choices">${q.options.map((text,i)=>`<button class="ex4-choice" type="button" data-int-answer="${safe(q.id)}:${i}"><span>${'ABCD'[i]}</span>${safe(text)}</button>`).join('')}</div></section>`).join(''):`<div class="ex-int-question"><strong>Você está em dia!</strong><p>Se errar uma questão nos módulos complementares, ela aparecerá aqui para uma nova tentativa.</p></div>`}${future.length?`<details class="ex-int-upcoming"><summary>Próximas revisões (${future.length})</summary><ul>${future.slice(0,20).map(q=>`<li>${safe(q.label)} — ${safeDate(whenDue(q))}</li>`).join('')}</ul></details>`:''}<div class="ex-bottom-actions"><button class="btn" data-topic="complementos">📘 Estudar novos conteúdos</button><button class="btn" data-topic="graficos">📉 Laboratório de gráficos</button></div><p class="muted small">As questões das trilhas antigas continuam na Revisão de Erros original. Os gráficos e as leituras usam seus próprios desafios e revisões. O catálogo unificado permite ampliar essa integração sem mudar identificadores.</p>`;
  }
  function record(correct){const day=window.__exataslabLearning?.dayKey?.();if(!day)return;const hist=state.dailyHistory||{},row=hist[day]||{quiz:0,quizRight:0,practice:0,practiceRight:0,reading:0,readingQuestions:0,readingRight:0};row.practice=Math.min(10000,(row.practice||0)+1);if(correct)row.practiceRight=Math.min(10000,(row.practiceRight||0)+1);hist[day]=row;state.dailyHistory=hist;}
  function answer(id,choice){const q=extraById.get(id);if(!q||!isWrong(q)||whenDue(q)>Date.now()||!Number.isInteger(choice)||choice<0||choice>=q.options.length)return;
    const correct=choice===q.correct,stage=state.extraReviews[id]?.stage||0,days=correct?[3,7,14,30][Math.min(stage,3)]:1;
    state.extraReviews[id]={revision:REV,stage:correct?Math.min(4,stage+1):0,nextAt:Date.now()+days*DAY};
    latest={correct,why:q.explanation};record(correct);saveState();render();
  }
  const oldNav=renderNav;renderNav=function(){oldNav();nav();};
  const oldApp=renderApp;renderApp=function(){if(currentView==='revisao4'){renderNav();renderStats();render();document.body.classList.remove('sidebar-open');$('menuToggle').setAttribute('aria-expanded','false');}else oldApp();};
  const oldNavigate=navigate;navigate=function(id){if(id==='revisao4'){latest=null;currentView=id;searchTerm='';$('searchInput').value='';renderApp();window.scrollTo({top:0,behavior:'smooth'});$('view').focus({preventScroll:true});}else oldNavigate(id);};
  const oldValidate=elValidateBackup;elValidateBackup=function(value){const result=oldValidate(value);result.newState.extraReviews=normalizeReviews(value.storage?.[STORAGE_KEY]?.extraReviews);return result;};
  document.addEventListener('click',event=>{const b=event.target.closest('[data-int-answer]');if(!b)return;const m=/^(extra:[^:]+:\d+):(\d+)$/.exec(b.dataset.intAnswer);if(m)answer(m[1],Number(m[2]));});
  const style=document.createElement('style');style.id='exataslab-integracao-4';style.textContent=`.ex-int-stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:25px 0}.ex-int-stats>span{background:var(--panel);border:1px solid var(--border);padding:15px;border-radius:12px;display:grid;gap:6px}.ex-int-stats strong{font-size:1.5rem}.ex-int-question{background:var(--panel);border:1px solid var(--border);border-radius:15px;padding:20px;margin:16px 0}.ex-int-question h2{font-size:1.05rem;margin:12px 0}.ex-int-question p{margin:12px 0}.ex-int-choices{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:15px 0}.ex-int-feedback{padding:15px;background:var(--panel-2);border:1px solid var(--border);border-radius:12px;margin:16px 0}.ex-int-feedback.good{border-color:var(--green)}.ex-int-feedback.bad{border-color:var(--red)}.ex-int-upcoming{padding:15px;background:var(--panel);border:1px solid var(--border);border-radius:12px;margin:18px 0}.ex-int-upcoming ul{padding-left:23px;line-height:1.8}@media(max-width:650px){.ex-int-stats,.ex-int-choices{grid-template-columns:1fr}}`;
  document.head.appendChild(style);
  window.__exataslabCore4={bank:BANK,legacy,extras,graphs,chapters,normalizeReviews,due,answer};saveState();renderApp();
})();