/* ExatasLab Fundação 3.0 — 4 módulos curriculares complementares, 16 questões novas.
   Não altera as 13 trilhas nem os 325 enunciados preexistentes. */
(() => {
  'use strict';
  const REV='complementar-v1', safe=escapeHTML;
  const MODULES=[
    {id:'estatistica',title:'Estatística descritiva',area:'Matemática',icon:'📊',level:'Fundamentos',context:'Estatística ajuda a resumir dados sem esconder sua variabilidade.',terms:[['Média','Soma de todos os valores dividida pela quantidade de observações.'],['Mediana','Valor central dos dados ordenados. Com quantidade par, usamos a média dos dois valores centrais.'],['Moda','Valor ou valores mais frequentes. Uma lista pode ter duas modas ou nenhuma.']],formula:'\\bar{x}=\\frac{x_1+x_2+\\dots+x_n}{n}',symbols:'x̄ (x barra): média; x₁, x₂, ...: observações; n: quantidade de observações.',steps:['Considere três notas: 4, 7 e 10.','Somamos as três notas: 4+7+10=21.','Dividimos por 3: média=7.'],more:'A média é sensível a valores extremos; a mediana pode representar melhor uma distribuição assimétrica.',source:['OpenStax — Introductory Statistics 2e (conceitos de tendência central)','https://openstax.org/details/books/introductory-statistics-2e'],questions:[
      {q:'Qual é a média dos valores 4, 7 e 10?',a:['6','7','8','9'],c:1,why:'(4+7+10)/3=21/3=7.'},
      {q:'Qual é a mediana dos valores 2, 3, 9 e 15?',a:['3','6','9','7'],c:1,why:'São 4 valores ordenados. Os centrais são 3 e 9, então (3+9)/2=6.'},
      {q:'No conjunto 2, 2, 5, 5, 9, qual é a moda?',a:['Apenas 2','Apenas 5','2 e 5','9'],c:2,why:'2 e 5 aparecem duas vezes cada um; o conjunto é bimodal.'},
      {q:'Uma nota 2 tem peso 1; outra nota 8 tem peso 3. Qual a média ponderada?',a:['5','6','6,5','7'],c:2,why:'(2·1+8·3)/(1+3)=26/4=6,5.'}
    ]},
    {id:'financeira',title:'Matemática financeira',area:'Matemática',icon:'💰',level:'Fundamentos',context:'Juros e porcentagens permitem comparar preços, descontos e o crescimento de valores ao longo do tempo.',terms:[['Capital','Valor inicial aplicado, emprestado ou tomado.'],['Taxa','Porcentagem aplicada em cada período, convertida para número decimal nos cálculos.'],['Juros','Valor acrescido ao capital devido à passagem do tempo e à taxa utilizada.']],formula:'J=C\\cdot i\\cdot t',symbols:'J: juros simples; C: capital inicial; i: taxa por período em forma decimal; t: número de períodos.',steps:['Considere capital de R$ 1.000, taxa de 2% ao mês e prazo de 3 meses.','Converta 2% para decimal: i=0,02.','J=1000·0,02·3=R$ 60. Montante total: R$ 1.060.'],more:'Juros simples crescem linearmente. Em juros compostos, cada período pode incorporar os juros anteriores.',source:['OpenStax — Contemporary Mathematics (livro; finanças e porcentagens)','https://openstax.org/details/books/contemporary-mathematics'],questions:[
      {q:'Juros simples de R$ 1.000 a 2% ao mês por 3 meses:',a:['R$ 20','R$ 60','R$ 106','R$ 1.060'],c:1,why:'J=1000·0,02·3=60. O montante seria 1060.'},
      {q:'R$ 1.000 rendendo 10% de juros compostos ao mês por 2 meses resulta em:',a:['R$ 1.100','R$ 1.200','R$ 1.210','R$ 1.020'],c:2,why:'M=1000·(1,10)²=1210.'},
      {q:'Um produto de R$ 150 recebe desconto de 20%. Qual será o novo preço?',a:['R$ 100','R$ 120','R$ 130','R$ 140'],c:1,why:'20% de 150=30; 150−30=120.'},
      {q:'Um preço de R$ 100 aumenta 10% e depois mais 10%. Qual é o valor final?',a:['R$ 110','R$ 120','R$ 121','R$ 122'],c:2,why:'Os aumentos são sucessivos: 100·1,1·1,1=121, não 120.'}
    ]},
    {id:'hidrostatica',title:'Hidrostática',area:'Física',icon:'🌊',level:'Fundamentos',context:'Fluidos em repouso exercem pressão, e corpos imersos podem receber força de empuxo.',terms:[['Pressão','Força perpendicular dividida pela área em que atua.'],['Densidade','Massa dividida pelo volume ocupado por uma substância.'],['Empuxo','Força resultante vertical exercida pelo fluido sobre um corpo imerso.']],formula:'p=\\frac{F}{A}',symbols:'p: pressão em pascals (Pa); F: força perpendicular em newtons (N); A: área em metros quadrados (m²).',steps:['Uma força de 100 N age perpendicularmente sobre 2 m².','Substitua: p=100/2.','A pressão é 50 Pa.'],more:'Em um líquido homogêneo em equilíbrio, o acréscimo de pressão com a profundidade é Δp=ρgh.',source:['OpenStax — University Physics Vol. 1 (livro; mecânica dos fluidos)','https://openstax.org/details/books/university-physics-volume-1'],questions:[
      {q:'Uma força perpendicular de 100 N atua numa área de 2 m². Qual é a pressão?',a:['20 Pa','50 Pa','100 Pa','200 Pa'],c:1,why:'p=F/A=100/2=50 Pa.'},
      {q:'Com densidade 1000 kg/m³ e g=10 m/s², qual o acréscimo de pressão a 2 m de profundidade?',a:['2.000 Pa','5.000 Pa','10.000 Pa','20.000 Pa'],c:3,why:'Δp=ρgh=1000·10·2=20.000 Pa. É o acréscimo, não a pressão absoluta.'},
      {q:'Qual é a densidade de um objeto de 600 g que ocupa 200 cm³?',a:['0,3 g/cm³','2 g/cm³','3 g/cm³','30 g/cm³'],c:2,why:'ρ=m/V=600/200=3 g/cm³.'},
      {q:'Um corpo desloca 0,002 m³ de água (ρ=1000 kg/m³). Com g=10 m/s², qual empuxo recebe?',a:['2 N','20 N','200 N','2000 N'],c:1,why:'E=ρgV=1000·10·0,002=20 N.'}
    ]},
    {id:'gravitacao',title:'Gravitação',area:'Física',icon:'🪐',level:'Fundamentos',context:'Corpos com massa exercem atração gravitacional mútua. A intensidade depende das massas e da distância.',terms:[['Massa','Grandeza associada à inércia e à interação gravitacional, medida em quilogramas.'],['Peso','Força gravitacional sobre um corpo. Não é a mesma coisa que massa.'],['Distância entre centros','Separação usada na lei gravitacional para corpos esféricos idealizados.']],formula:'F=G\\frac{m_1m_2}{r^2}',symbols:'F: força gravitacional (N); G: constante universal; m₁ e m₂: massas (kg); r: distância entre centros (m).',steps:['Considere dois corpos de 10 kg e 20 kg separados por 2 m.','F=G·(10·20)/2²=50G.','Usando G≈6,67×10⁻¹¹, obtemos F≈3,335×10⁻⁹ N.'],more:'A lei vale com essas formas para massas pontuais e corpos esféricos em condições apropriadas. Dobrar r reduz F a um quarto.',source:['OpenStax — University Physics Vol. 1 (livro; gravitação)','https://openstax.org/details/books/university-physics-volume-1'],questions:[
      {q:'Qual o peso aproximado de uma massa de 6 kg onde g=10 m/s²?',a:['0,6 N','6 N','60 N','600 N'],c:2,why:'Peso P=m·g=6·10=60 N.'},
      {q:'Se a distância entre dois corpos dobra e as massas não mudam, a força gravitacional fica:',a:['Metade','Um quarto','O dobro','Quatro vezes maior'],c:1,why:'F é inversamente proporcional a r²: 1/(2r)²=1/(4r²).'},
      {q:'Duas massas de 10 kg e 20 kg estão a 2 m. Com G≈6,67×10⁻¹¹, a força vale aproximadamente:',a:['3,335×10⁻⁹ N','6,67×10⁻⁹ N','3,335 N','2×10⁻¹⁰ N'],c:0,why:'F=6,67×10⁻¹¹·(200/4)=3,335×10⁻⁹ N.'},
      {q:'Por que astronautas em órbita parecem flutuar?',a:['Porque não existe gravidade em órbita','Porque corpo e veículo estão em queda livre orbital','Porque a massa vira zero','Porque o espaço bloqueia todas as forças'],c:1,why:'A gravidade continua atuando; veículo e ocupantes caem continuamente em torno da Terra.'}
    ]}
  ];
  const $=id=>document.getElementById(id);
  const get=id=>MODULES.find(m=>m.id===id);
  let active=null;
  function normalize(raw){const result={};if(!raw||typeof raw!=='object'||Array.isArray(raw))return result;
    for(const mod of MODULES){const collection=raw[mod.id];if(!collection||typeof collection!=='object')continue;const responses={};
      for(let i=0;i<mod.questions.length;i++){const q=mod.questions[i],v=collection['q'+i];if(v?.revision!==REV||!Number.isInteger(v.choice)||v.choice<0||v.choice>=q.a.length)continue;
        responses['q'+i]={revision:REV,choice:v.choice,correct:v.choice===q.c};}
      if(Object.keys(responses).length)result[mod.id]=responses;
    }return result;
  }
  const refs=mod=>`<details class="ex4-ref"><summary>Obra de referência</summary><p>Explicação original do ExatasLab; não reproduz texto do livro.</p><a href="${mod.source[1]}" target="_blank" rel="noopener noreferrer">${safe(mod.source[0])}</a></details>`;
  function card(mod){const responses=state.extraAnswers?.[mod.id]||{},n=Object.keys(responses).length;
    return `<button type="button" class="ex4-module" data-ex4-open="${mod.id}"><span aria-hidden="true">${mod.icon}</span><strong>${safe(mod.title)}</strong><small>${safe(mod.area)} · ${n}/${mod.questions.length} respondidas</small></button>`;}
  function catalog(){const el=$('view');el.innerHTML=`<div class="crumbs"><button data-topic="inicio">Início</button><span>/</span><span>Novos conteúdos</span></div><div class="eyebrow">Ampliando o currículo</div><h1>Novos conteúdos</h1><p class="lead">Quatro módulos complementares de Matemática e Física, cada um com definições, fórmula, cálculo comentado e quatro questões. Suas respostas são salvas sem alterar as 325 questões das trilhas originais.</p><div class="ex4-grid">${MODULES.map(card).join('')}</div><p class="muted small">Esses módulos iniciam a expansão curricular. Não representam ainda todo o currículo do Ensino Médio.</p>`;}
  function questionHTML(mod,q,i){const previous=state.extraAnswers?.[mod.id]?.['q'+i];
    return `<article class="ex4-question" id="extra-${mod.id}-${i}"><h3>${i+1}. ${safe(q.q)}</h3><div class="ex4-answers">${q.a.map((answer,j)=>`<button type="button" data-ex4-answer="${mod.id}:${i}:${j}" class="ex4-choice ${previous?(j===q.c?'correct':j===previous.choice?'incorrect':''):''}" ${previous?'disabled':''}><span>${'ABCD'[j]}</span>${safe(answer)}</button>`).join('')}</div>${previous?`<div class="feedback show ${previous.correct?'good':'bad'}"><strong>${previous.correct?'Correto!':'Revisão da resposta'}</strong>${safe(q.why)}</div>`:''}</article>`;}
  function lesson(mod){const el=$('view'),answers=state.extraAnswers?.[mod.id]||{},n=Object.keys(answers).length;
    el.innerHTML=`<div class="crumbs"><button data-topic="complementos">Novos conteúdos</button><span>/</span><span>${safe(mod.title)}</span></div><div class="eyebrow">${safe(mod.area)} · ${safe(mod.level)}</div><h1>${mod.icon} ${safe(mod.title)}</h1><p class="lead">${safe(mod.context)}</p>
    <section class="study-card ex4-lesson"><h2>1. O que significam os termos?</h2><div class="ex4-terms">${mod.terms.map(([a,b])=>`<div><strong>${safe(a)}</strong><p>${safe(b)}</p></div>`).join('')}</div><h2>2. Conheça a fórmula</h2><div class="ex4-formula">\\[${mod.formula}\\]</div><p><strong>Cada símbolo:</strong> ${safe(mod.symbols)}</p><h2>3. Cálculo passo a passo</h2><ol>${mod.steps.map(line=>`<li>${safe(line)}</li>`).join('')}</ol><details><summary>Quando aprofundar</summary><p>${safe(mod.more)}</p></details>${refs(mod)}</section>
    <section class="study-card ex4-practice"><h2>4. Agora é sua vez</h2><p class="muted small">${n}/${mod.questions.length} questões respondidas; respostas comentadas aparecem após a escolha.</p>${mod.questions.map((q,i)=>questionHTML(mod,q,i)).join('')}</section><div class="quick-links"><button class="btn" data-topic="complementos">← Voltar aos módulos</button></div>`;
    renderMath(el);
  }
  function render(){renderNav();renderStats();const mod=get(active);if(mod)lesson(mod);else catalog();document.body.classList.remove('sidebar-open');$('menuToggle').setAttribute('aria-expanded','false');}
  const oldNav=renderNav;renderNav=function(){oldNav();const nav=$('mainNav');nav?.insertAdjacentHTML('beforeend',`<div class="side-label">Currículo complementar</div><button class="nav-btn ${currentView==='complementos'?'active':''}" data-topic="complementos"><span class="nav-icon">📘</span><span>Novos conteúdos</span></button>`);};
  const oldApp=renderApp;renderApp=function(){if(currentView==='complementos')render();else oldApp();};
  const oldNavigate=navigate;navigate=function(id){if(id==='complementos'){active=null;currentView=id;searchTerm='';$('searchInput').value='';renderApp();window.scrollTo({top:0,behavior:'smooth'});$('view').focus({preventScroll:true});}else oldNavigate(id);};
  const oldValidate=elValidateBackup;elValidateBackup=function(value){const result=oldValidate(value);result.newState.extraAnswers=normalize(value.storage?.[STORAGE_KEY]?.extraAnswers);return result;};
  state.extraAnswers=normalize(state.extraAnswers);
  function recordExtraActivity(correct){
    const day=window.__exataslabLearning?.dayKey?.();if(!day)return;
    const hist=state.dailyHistory||{};const row=hist[day]||{quiz:0,quizRight:0,practice:0,practiceRight:0,reading:0,readingQuestions:0,readingRight:0};
    row.quiz=Math.min(10000,(row.quiz||0)+1);if(correct)row.quizRight=Math.min(10000,(row.quizRight||0)+1);
    hist[day]=row;state.dailyHistory=hist;
  }
  document.addEventListener('click',event=>{
    const open=event.target.closest('[data-ex4-open]');if(open){const id=open.dataset.ex4Open;if(!get(id))return;active=id;renderApp();window.scrollTo({top:0,behavior:'smooth'});return;}
    const answer=event.target.closest('[data-ex4-answer]');if(!answer)return;
    const match=/^([^:]+):(\d+):(\d+)$/.exec(answer.dataset.ex4Answer);if(!match)return;
    const mod=get(match[1]),i=Number(match[2]),choice=Number(match[3]);if(!mod||!mod.questions[i]||!Number.isInteger(choice)||choice<0||choice>=mod.questions[i].a.length)return;
    state.extraAnswers=normalize(state.extraAnswers);
    if(state.extraAnswers[mod.id]?.['q'+i])return;
    const q=mod.questions[i];state.extraAnswers[mod.id]??={};state.extraAnswers[mod.id]['q'+i]={revision:REV,choice,correct:choice===q.c};recordExtraActivity(choice===q.c);saveState();renderApp();$('extra-'+mod.id+'-'+i)?.scrollIntoView({block:'center'});
    showToast(choice===q.c?'Correto!':'Resposta comentada disponível.');
  });
  const style=document.createElement('style');style.textContent=`
    .ex4-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px;margin:24px 0}.ex4-module{border:1px solid var(--border);border-radius:16px;text-align:left;background:var(--panel);color:var(--text);padding:22px;display:grid;gap:9px}.ex4-module:hover{border-color:var(--accent)}.ex4-module>span{font-size:1.5rem}.ex4-module>small{color:var(--muted)}.ex4-lesson,.ex4-practice{margin-top:20px}.ex4-lesson h2{margin:18px 0 12px;font-size:1.15rem}.ex4-lesson h2:first-child{margin-top:0}.ex4-terms{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.ex4-terms>div{background:var(--panel-2);border-radius:9px;padding:12px}.ex4-terms p{font-size:.84rem;line-height:1.6}.ex4-formula{background:var(--panel-2);padding:12px 5px;overflow-x:auto;border-radius:12px;text-align:center}.ex4-lesson ol{padding-left:25px;line-height:1.8}.ex4-lesson li{padding-left:5px}.ex4-lesson details{background:var(--panel-2);padding:12px;border-radius:9px;margin:10px 0}.ex4-lesson summary{cursor:pointer}.ex4-ref a{color:var(--accent)}.ex4-question{padding:18px 0;border-bottom:1px solid var(--border)}.ex4-question h3{font-size:.95rem;margin:0 0 13px}.ex4-answers{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.ex4-choice{display:flex;align-items:center;gap:10px;text-align:left;color:var(--text);background:var(--panel-2);border:1px solid var(--border);border-radius:10px;padding:12px;font-size:.82rem}.ex4-choice:hover:not(:disabled){border-color:var(--accent)}.ex4-choice span{font-weight:800;color:var(--muted)}.ex4-choice.correct{border-color:var(--green)}.ex4-choice.incorrect{border-color:var(--red)}.ex4-choice:disabled{cursor:default}.ex4-question .feedback{margin-top:12px}
    @media(max-width:650px){.ex4-grid,.ex4-answers{grid-template-columns:1fr}.ex4-terms{grid-template-columns:1fr}}
  `;document.head.appendChild(style);
  window.__exataslabExtra={modules:MODULES,normalize};saveState();renderApp();
})();
