/* ExatasLab 4.0.2 experimental — interface sem migração de dados. */
(function(root){
'use strict';
function calculate(source){
 if(typeof source!=='string'||source.length>200)throw Error('Expressão muito longa.');
 const s=source.replace(/,/g,'.').replace(/×/g,'*').replace(/÷/g,'/');let i=0,depth=0;
 const skip=()=>{while(/\s/.test(s[i]||'')&&i<s.length)i++;};
 const take=c=>{skip();if(s[i]===c){i++;return true;}return false;};
 function atom(){skip();if(++depth>30)throw Error('Muitos parênteses.');let v;
  if(take('(')){v=sum();if(!take(')'))throw Error('Feche os parênteses.');}
  else {const m=s.slice(i).match(/^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/);if(!m)throw Error('Expressão inválida.');i+=m[0].length;v=Number(m[0]);}
  depth--;return v;
 }
 function unary(){if(take('+'))return unary();if(take('-'))return -unary();return atom();}
 function product(){let v=unary();while(true){if(take('*'))v*=unary();else if(take('/')){const d=unary();if(d===0)throw Error('Não é possível dividir por zero.');v/=d;}else return v;}}
 function sum(){let v=product();while(true){if(take('+'))v+=product();else if(take('-'))v-=product();else return v;}}
 const value=sum();skip();if(i!==s.length||!Number.isFinite(value))throw Error('Expressão inválida ou resultado fora do limite.');return Number(value.toPrecision(14));
}
root.ExatasCalculator={calculate};
if(typeof document==='undefined')return;
const preferences=new Map();let active=null;
const style=document.createElement('style');style.textContent=`[hidden]{display:none!important}.ex-study-tabs,.ex-study-pages{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0}.ex-study-tabs button[aria-selected=true]{border-color:var(--accent);font-weight:800}.ex-study-pages select,.ex-calc input{background:var(--panel);color:var(--text);border:1px solid var(--border);border-radius:8px;padding:10px;max-width:100%}.ex-calc{background:var(--panel);border:1px solid var(--border);border-radius:14px;padding:16px;margin:12px 0;max-width:380px}.ex-calc-keys{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px;margin-top:10px}.ex-calc-keys button{min-height:52px;padding:8px 3px;font-size:16px;font-weight:700}.ex-calc-keys button[data-operation]{border:2px solid var(--accent);background:var(--panel)}.ex-calc-reading{overflow-wrap:anywhere;font-size:18px;line-height:1.6;margin:12px 0}.ex-calc input{width:100%;box-sizing:border-box;font-size:22px;letter-spacing:1px}.ex-calc output{display:block;min-height:1.5em;margin-top:10px}.ex-study-pages button{min-height:44px}`;document.head.append(style);
function calculator(container,question){
 const button=document.createElement('button');button.className='btn';button.type='button';button.textContent='🧮 Abrir calculadora';button.setAttribute('aria-expanded','false');
 const panel=document.createElement('section');panel.className='ex-calc';panel.hidden=true;panel.innerHTML='<label>Expressão matemática<input aria-label="Expressão matemática" inputmode="decimal" maxlength="200" autocomplete="off"></label><p class="ex-calc-reading" aria-live="polite"></p><output aria-live="polite"></output><div class="ex-calc-keys"></div><p class="muted small">Multi = multiplicar; Div = dividir. + = somar; − = subtrair; = mostra o resultado. Os parênteses agrupam a conta. A ferramenta não corrige questões.</p>';
 const input=panel.querySelector('input'),output=panel.querySelector('output');
 const labels={'*':'Multi','/':'Div','-':'−','+':'+'};
 const names={'*':'multiplicar','/':'dividir','+':'somar','-':'subtrair','=':'calcular resultado'};
 const reading=panel.querySelector('.ex-calc-reading');
 const updateReading=()=>{reading.textContent=input.value?'Leitura: '+input.value.replace(/[*/+−×÷-]/g,c=>' '+({'*':'vezes','×':'vezes','/':'dividido por','÷':'dividido por','+':'mais','-':'menos','−':'menos'}[c])+' '):'';};
 input.oninput=()=>{output.textContent='';updateReading();};
 const act=key=>{if(key!=='=')output.textContent='';if(key==='Limpar'){input.value='';output.textContent='';}else if(key==='Apagar'){input.value=input.value.slice(0,-1);}else if(key==='='){try{output.textContent='Resultado: '+calculate(input.value);}catch(e){output.textContent=e.message;}}else if(input.value.length<200)input.value+=key;updateReading();};
 for(const key of ['7','8','9','/','4','5','6','*','1','2','3','-','0','.','=','+','(',')','Limpar','Apagar']){const b=document.createElement('button');b.type='button';b.className='btn';b.textContent=labels[key]||key;if(labels[key]){b.dataset.operation=key;b.setAttribute('aria-label',labels[key]+' — '+names[key]);}b.onclick=()=>act(key);panel.querySelector('.ex-calc-keys').append(b);}
 button.onclick=()=>{panel.hidden=!panel.hidden;button.textContent=panel.hidden?'🧮 Abrir calculadora':'Fechar calculadora';button.setAttribute('aria-expanded',String(!panel.hidden));if(!panel.hidden)input.focus({preventScroll:true});};
 input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();act('=');}if(e.key==='Escape'){panel.hidden=true;button.textContent='🧮 Abrir calculadora';button.setAttribute('aria-expanded','false');button.focus({preventScroll:true});}};
 container.append(button,panel);
 return q=>{button.disabled=q?.calculatorAllowed===false;if(button.disabled){panel.hidden=true;button.textContent='Calculadora indisponível nesta questão';button.setAttribute('aria-expanded','false');}else button.textContent=panel.hidden?'🧮 Abrir calculadora':'Fechar calculadora';};
}
function mount(key,theory,practice,articles,questionAt,anchor){
 if(practice.dataset.studyMounted)return;practice.dataset.studyMounted='true';
 const pref=preferences.get(key)||{tab:'theory',index:0};preferences.set(key,pref);
 practice.setAttribute('role','tabpanel');practice.id=practice.id||'ex-practice-panel';
 const tabs=document.createElement('div');tabs.className='ex-study-tabs';tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Modo de estudo');anchor.before(tabs);
 const pages=document.createElement('div');pages.className='ex-study-pages';
 const prev=document.createElement('button'),next=document.createElement('button'),select=document.createElement('select');prev.textContent='← Anterior';next.textContent='Próxima →';prev.className=next.className='btn';prev.type=next.type='button';select.setAttribute('aria-label','Selecionar questão');
 articles.forEach((a,i)=>{const op=document.createElement('option');op.value=i;op.textContent=`Questão ${i+1} de ${articles.length}`;select.append(op);});pages.append(prev,select,next);practice.prepend(pages);
 const tools=document.createElement('div');pages.after(tools);const updateCalc=calculator(tools);
 function showQuestion(index){pref.index=Math.max(0,Math.min(articles.length-1,index));articles.forEach((a,i)=>a.hidden=i!==pref.index);select.value=pref.index;prev.disabled=pref.index===0;next.disabled=pref.index===articles.length-1;updateCalc(questionAt(pref.index));}
 prev.onclick=()=>showQuestion(pref.index-1);next.onclick=()=>showQuestion(pref.index+1);select.onchange=()=>showQuestion(Number(select.value));
 function setTab(tab,focus=false){pref.tab=tab;theory.forEach(e=>e.hidden=tab!=='theory');practice.hidden=tab!=='questions';tabs.querySelectorAll('button').forEach(b=>{b.setAttribute('aria-selected',String(b.dataset.tab===tab));b.tabIndex=b.dataset.tab===tab?0:-1;});if(focus)tabs.querySelector(`[data-tab="${tab}"]`).focus({preventScroll:true});}
 for(const [id,label] of [['theory','📖 Teoria'],['questions','✏️ Questões']]){const b=document.createElement('button');b.type='button';b.className='btn';b.dataset.tab=id;b.setAttribute('role','tab');b.id='ex-study-tab-'+id;if(id==='questions')b.setAttribute('aria-controls',practice.id);b.textContent=label;b.onclick=()=>setTab(id);b.onkeydown=e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();setTab(e.key==='Home'?'theory':e.key==='End'?'questions':pref.tab==='theory'?'questions':'theory',true);}};tabs.append(b);}
 practice.setAttribute('aria-labelledby','ex-study-tab-questions');active={setTab,showQuestion};showQuestion(pref.index);setTab(pref.tab);
}
const previousRender=renderTopic;renderTopic=function(t){previousRender(t);const quiz=document.getElementById('quiz');const theory=[...document.querySelector('.study-main').children].filter(e=>e!==quiz);mount(t.id,theory,quiz,[...quiz.querySelectorAll('.question')],i=>t.quiz[i],document.querySelector('.study-layout'));};
const previousAction=handleAction;handleAction=function(action,id){if(action==='jump-quiz'&&active){active.setTab('questions');return;}return previousAction(action,id);};
document.addEventListener('click',e=>{const a=e.target.closest('.rail-links a');if(!a||!active)return;e.preventDefault();active.setTab(a.getAttribute('href')==='#quiz'?'questions':'theory');},true);
// Complementary lessons keep their independent answer IDs and review integration.
function decorateExtra(){const practice=document.querySelector('.ex4-practice'),theory=document.querySelector('.ex4-lesson');if(!practice||!theory||practice.dataset.studyMounted)return;const a=practice.querySelector('[data-ex4-answer]');if(!a)return;const id=a.dataset.ex4Answer.split(':')[0];mount('extra:'+id,[theory],practice,[...practice.querySelectorAll('.ex4-question')],i=>window.__exataslabExtra?.modules?.find(m=>m.id===id)?.questions[i],theory);}
new MutationObserver(decorateExtra).observe(document.getElementById('view'),{childList:true});
renderApp();
})(typeof window==='undefined'?globalThis:window);
