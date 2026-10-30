/* ExatasLab Fundação 3.0 — aulas progressivas e interpretação gráfica.
   Sem dependências externas, preserva IDs e respostas das 325 questões anteriores. */
(() => {
  'use strict';
  const V = 'graf-v1';
  const esc = escapeHTML;
  const SOURCES = {
    mat: [
      ['OpenStax, Algebra and Trigonometry 2e, seção 5.1 (funções quadráticas)', 'https://openstax.org/books/algebra-and-trigonometry-2e/pages/5-1-quadratic-functions'],
      ['OpenStax, Precalculus 2e, apêndice A (gráficos de funções)', 'https://openstax.org/books/precalculus-2e/pages/a-basic-functions-and-identities']
    ],
    fis: [
      ['OpenStax, University Physics Vol. 1, seção 3.1 (posição e deslocamento)', 'https://openstax.org/books/university-physics-volume-1/pages/3-1-position-displacement-and-average-velocity'],
      ['OpenStax, University Physics Vol. 1, seção 3.2 (velocidade e gráficos)', 'https://openstax.org/books/university-physics-volume-1/pages/3-2-instantaneous-velocity-and-speed']
    ]
  };
  const GLOSSARY = {
"função par":"Domínio simétrico e f(−x)=f(x) para todo x: simetria no eixo y.","função ímpar":"Domínio simétrico e f(−x)=−f(x) para todo x: simetria na origem.","simetria de funções":"Correspondência entre pontos refletidos; paridade depende também do domínio.","deslocamento vertical":"f(x)+k move o gráfico k unidades verticalmente; k negativo desce.","deslocamento horizontal":"f(x−h) move h unidades horizontalmente; h positivo vai à direita.","reflexão gráfica":"−f(x) reflete no eixo x; f(−x) reflete no eixo y.","função módulo":"f(x)=|x| tem gráfico em V e mínimo zero. Não confundir com resto da divisão.","valor absoluto":"Distância até zero: |x|=√(x²), sempre não negativa.","concavidade":"Em ax²+bx+c, a positivo abre para cima e a negativo para baixo.","discriminante":"Δ=b²−4ac determina a quantidade de raízes reais de uma quadrática.","estudo de sinal":"Determinação dos intervalos em que a função é positiva, negativa ou zero.","inequação quadrática":"Desigualdade envolvendo expressão quadrática; ≥ e ≤ incluem as raízes quando pertinentes.",
    'variável':'Letra que representa um valor que pode variar ou que desejamos descobrir. Exemplo: x em f(x).',
    'coeficiente':'Número que multiplica uma variável. Em 3x² − 5x + 2, os coeficientes de x² e x são 3 e −5.',
    'termo constante':'Número sem variável. Em x² − 5x + 6, o termo constante é 6.',
    'domínio':'Conjunto de valores de entrada permitidos para uma função.',
    'imagem':'Conjunto de resultados que uma função realmente assume.',
    'raiz':'Valor da variável que faz a função valer zero; no gráfico, é onde a curva encontra o eixo horizontal.',
    'discriminante':'Cálculo usado para investigar quantas raízes reais distintas uma equação quadrática possui.',
    'delta (Δ)':'Letra grega delta, escrita Δ; nas equações quadráticas representa o discriminante.',
    'parábola':'Curva que representa uma função quadrática. Sua abertura pode ser para cima ou para baixo.',
    'vértice':'Ponto mais alto ou mais baixo de uma parábola, conforme sua abertura.',
    'plano cartesiano':'Sistema com dois eixos perpendiculares, x (horizontal) e y (vertical), usado para localizar pontos.',
    'coeficiente angular':'Número que determina a inclinação de uma reta; indica quanto y varia quando x aumenta uma unidade.',
    'velocidade média':'Razão entre deslocamento e intervalo de tempo. Pode ter sinal positivo ou negativo.',
    'aceleração':'Taxa de variação da velocidade em relação ao tempo.',
    'módulo':'Distância de um número até zero na reta numérica. |−3| = 3 e |3| = 3.',
    'expoente':'Número que indica quantas vezes uma base é multiplicada por ela mesma. Em x², 2 é o expoente.'
  };
  const STARTERS = {
    funcoes:{title:'De uma expressão a um gráfico',intro:'Função é uma regra: você escolhe um valor de entrada e calcula um resultado.',formula:'f(x)=ax+b',symbols:'x: entrada; f(x): resultado; a: inclinação da reta; b: valor inicial.',steps:['Exemplo: f(x)=2x+1.','Escolha x=3 e substitua na expressão.','Calcule: f(3)=2·3+1=7.'],more:'Se a for positivo, a reta sobe da esquerda para a direita; se for negativo, desce.'},
    geometria:{title:'Localizando pontos sem adivinhar',intro:'Um ponto é identificado por dois números: primeiro a posição horizontal, depois a vertical.',formula:'P=(x,y)',symbols:'P: ponto; x: posição no eixo horizontal; y: posição no eixo vertical.',steps:['Exemplo: P=(2,3).','Parta da origem (0,0).','Ande 2 unidades para a direita e 3 para cima.'],more:'O plano cartesiano permite traduzir figuras em números e equações.'},
    trigonometria:{title:'Razões em um triângulo retângulo',intro:'As razões trigonométricas comparam comprimentos dos lados em relação a um ângulo.',formula:'\\sin(\\theta)=\\frac{\\text{cateto oposto}}{\\text{hipotenusa}}',symbols:'θ (teta): ângulo; cateto oposto: lado diante dele; hipotenusa: maior lado, oposto ao ângulo reto.',steps:['Identifique o ângulo que deseja estudar.','Localize o cateto oposto e a hipotenusa.','Divida a medida do cateto oposto pela hipotenusa.'],more:'Essa razão vale em triângulos retângulos; não confunda seno com a medida do ângulo.'},
    combinatoria:{title:'Contar possibilidades sem listar tudo',intro:'O princípio multiplicativo conta sequências de escolhas independentes.',formula:'N=a\\cdot b',symbols:'N: número de combinações; a: opções na primeira etapa; b: opções na segunda.',steps:['Imagine 3 camisetas e 2 calças.','Para cada camiseta existem 2 opções de calça.','Total: 3·2=6 combinações.'],more:'Se a ordem importar ou houver restrições, precisamos analisar o problema com cuidado.'},
    probabilidade:{title:'Probabilidade como uma proporção',intro:'Em um experimento com resultados igualmente prováveis, comparamos casos favoráveis ao total.',formula:'P(A)=\\frac{\\text{casos favoráveis}}{\\text{casos possíveis}}',symbols:'P(A): probabilidade do evento A; evento: resultado ou conjunto de resultados que queremos observar.',steps:['Em um dado justo, há 6 resultados possíveis.','Para obter 6, há 1 resultado favorável.','P(6)=1/6.'],more:'A fórmula de contagem simples depende de resultados equiprováveis (mesma chance).'},
    "progressões":{title:'Uma sequência que segue uma regra',intro:'Em uma progressão aritmética (PA), a diferença entre termos consecutivos é constante.',formula:'a_n=a_1+(n-1)r',symbols:'aₙ: termo na posição n; a₁: primeiro termo; n: posição; r: razão (diferença fixa).',steps:['Considere 2, 5, 8, 11, ...','A razão é r=3.','O quarto termo é 2+(4−1)·3=11.'],more:'A razão é uma subtração entre termos consecutivos, não uma multiplicação.'},
    logica:{title:'Concluir usando informações',intro:'Uma conclusão lógica depende das condições apresentadas, não apenas de algo parecer possível.',formula:'P\\Rightarrow Q',symbols:'P e Q: afirmações; ⇒: se P é verdadeiro, então Q deve ser verdadeiro.',steps:['Se chove, a rua fica molhada.','Está chovendo.','Concluímos que a rua fica molhada.'],more:'Ver a rua molhada não prova que choveu: outras causas são possíveis.'},
    cinematica:{title:'Deslocamento e tempo',intro:'A velocidade média relaciona a mudança de posição ao intervalo de tempo.',formula:'v_m=\\frac{\\Delta s}{\\Delta t}',symbols:'vₘ: velocidade média; Δ (delta): variação; s: posição; t: tempo.',steps:['Um objeto passa de 2 m para 12 m em 5 s.','Deslocamento: Δs=12−2=10 m.','Velocidade média: 10/5=2 m/s.'],more:'Deslocamento não é sempre igual à distância total percorrida.'},
    dinamica:{title:'Força resultante e movimento',intro:'A aceleração de um corpo depende da força resultante e de sua massa.',formula:'F_R=ma',symbols:'Fᵣ: força resultante; m: massa em quilogramas; a: aceleração em m/s².',steps:['Uma força resultante de 12 N atua sobre 3 kg.','Substitua: 12=3·a.','A aceleração é 4 m/s².'],more:'Força resultante significa a soma vetorial das forças, não necessariamente uma força isolada.'},
    termodinamica:{title:'Aquecimento e troca de energia',intro:'Calor é energia em trânsito entre sistemas por diferença de temperatura.',formula:'Q=mc\\Delta T',symbols:'Q: calor transferido; m: massa; c: calor específico; ΔT: temperatura final menos inicial.',steps:['Considere m=2 kg, c=100 J/(kg·°C) e ΔT=3 °C.','Substitua: Q=2·100·3.','Resultado: Q=600 J.'],more:'Essa relação considera calor específico constante e ausência de mudança de fase.'},
    eletromagnetismo:{title:'Corrente e resistência',intro:'Em um resistor ôhmico, a tensão elétrica é proporcional à corrente.',formula:'U=Ri',symbols:'U: tensão em volts (V); R: resistência em ohms (Ω); i: corrente em ampères (A).',steps:['Resistor de 4 Ω atravessado por corrente de 2 A.','Substitua: U=4·2.','Tensão: U=8 V.'],more:'A lei U=Ri descreve componentes em condições ôhmicas; outros podem ter comportamento diferente.'},
    optica:{title:'Como a luz muda de direção',intro:'A reflexão acontece quando a luz retorna ao meio de origem ao encontrar uma superfície.',formula:'\\theta_i=\\theta_r',symbols:'θᵢ: ângulo de incidência; θᵣ: ângulo de reflexão; ambos medidos em relação à reta normal.',steps:['A luz incide formando 30° com a normal.','Pela lei da reflexão, θᵣ=θᵢ.','O ângulo refletido também é 30°.'],more:'A normal é uma linha imaginária perpendicular à superfície no ponto de encontro.'},
    ondulatoria:{title:'Frequência, velocidade e comprimento',intro:'Uma onda se propaga com velocidade ligada à frequência e ao comprimento de onda.',formula:'v=\\lambda f',symbols:'v: velocidade da onda; λ (lambda): comprimento de onda; f: frequência em hertz (Hz).',steps:['Uma onda viaja a 12 m/s e tem 3 Hz.','Substitua: 12=λ·3.','Comprimento de onda: λ=4 m.'],more:'Ao mudar de meio, a frequência normalmente se mantém, mas a velocidade e λ podem mudar.'}
  };
  const TOPIC_SOURCES={
    funcoes:[SOURCES.mat[0],SOURCES.mat[1]],
    geometria:[['OpenStax — Precalculus 2e (livro; seções de geometria analítica)', 'https://openstax.org/details/books/precalculus-2e']],
    trigonometria:[['OpenStax — Algebra and Trigonometry 2e, seção 7.2', 'https://openstax.org/books/algebra-and-trigonometry-2e/pages/7-2-right-triangle-trigonometry']],
    combinatoria:[['OpenStax — Precalculus 2e (livro; técnicas de contagem)', 'https://openstax.org/details/books/precalculus-2e']],
    probabilidade:[['OpenStax — Introductory Statistics 2e (livro; probabilidades)', 'https://openstax.org/details/books/introductory-statistics-2e']],
    'progressões':[['OpenStax — Algebra and Trigonometry 2e (livro; sequências)', 'https://openstax.org/details/books/algebra-and-trigonometry-2e']],
    logica:[['OpenStax — Contemporary Mathematics (livro; raciocínio matemático)', 'https://openstax.org/details/books/contemporary-mathematics']],
    cinematica:SOURCES.fis,
    dinamica:[['OpenStax — University Physics Vol. 1 (livro; leis de Newton)','https://openstax.org/details/books/university-physics-volume-1']],
    termodinamica:[['OpenStax — University Physics Vol. 2 (livro; termodinâmica)','https://openstax.org/details/books/university-physics-volume-2']],
    eletromagnetismo:[['OpenStax — University Physics Vol. 2 (livro; eletricidade)','https://openstax.org/details/books/university-physics-volume-2']],
    optica:[['OpenStax — University Physics Vol. 3 (livro; óptica)','https://openstax.org/details/books/university-physics-volume-3']],
    ondulatoria:[['OpenStax — University Physics Vol. 1 (livro; oscilações e ondas)','https://openstax.org/details/books/university-physics-volume-1']]
  };
  function theoryCard(topic){
    const c=STARTERS[topic.id];if(!c)return '';
    const lines=c.steps.map((s,i)=>`<li>${esc(s)}</li>`).join('');
    const sources=(TOPIC_SOURCES[topic.id]||[]).map(s=>`<li><a href="${s[1]}" target="_blank" rel="noopener noreferrer">${esc(s[0])}</a></li>`).join('');
    return `<section class="ex3-starter study-card" aria-label="Introdução gradual"><div class="study-card-head"><span class="section-icon">🧭</span><div><h2>Comece pelo básico</h2><p>Sem pular definições nem pressupor conhecimentos prévios.</p></div></div>
      <div class="ex3-text"><h3>${esc(c.title)}</h3><p>${esc(c.intro)}</p><div class="ex3-formula">\\[${c.formula}\\]</div><p class="muted"><strong>O que significa:</strong> ${esc(c.symbols)}</p><h4>Exemplo guiado</h4><ol>${lines}</ol>
      <details><summary>Entenda um pouco mais</summary><p>${esc(c.more)}</p></details><details><summary>Referências para aprofundamento</summary><p>Texto original do ExatasLab, com abordagem fundamentada em livros didáticos abertos. Não há transcrição literal das obras.</p><ul>${sources}</ul></details></div></section>`;
  }
  function glossary(){return `<section class="study-card ex3-gloss"><div class="study-card-head"><span class="section-icon">📚</span><div><h2>Glossário de símbolos e termos</h2><p>Abra somente a definição que precisar.</p></div></div><div class="ex3-gloss-grid">${Object.entries(GLOSSARY).map(([k,v])=>`<details><summary>${esc(k)}</summary><p>${esc(v)}</p></details>`).join('')}</div></section>`;}
  function decorateTopic(t){
    const first=document.getElementById('intuicao');if(!first||document.querySelector('.ex3-starter'))return;
    first.insertAdjacentHTML('beforebegin',theoryCard(t));
    document.getElementById('teoria')?.insertAdjacentHTML('beforebegin',glossary());
    // A teoria antiga continua integralmente disponível, mas não ocupa a tela toda de início.
    document.querySelectorAll('#teoria .theory-content > section').forEach(section=>{
      const h=section.querySelector('h3');if(!h)return;
      const details=document.createElement('details');details.className='ex3-advanced';
      const summary=document.createElement('summary');summary.textContent=h.textContent;
      h.remove();while(section.firstChild)details.appendChild(section.firstChild);
      section.appendChild(details);details.prepend(summary);
    });
    const rail=document.querySelector('.rail-links');if(rail)rail.insertAdjacentHTML('afterbegin','<a href="#intuicao">Comece pelo básico ↑</a>');
    if(t.id==='funcoes'){
      const bar=document.getElementById('quiz');if(bar)bar.insertAdjacentHTML('beforebegin','<section class="study-card ex3-call"><h2>📊 Laboratório de gráficos</h2><p>Compare funções com curvas em escala padronizada, sem arrastar fórmulas ou instalar bibliotecas.</p><button class="btn primary" data-topic="graficos">Praticar interpretação gráfica</button></section>');
    }
    renderMath(document.getElementById('view'));
  }
  // Gráficos com domínio definido, recorte do desenho e escalas idênticas entre alternativas.
  const F = {
    l1:{label:'y=x+1',fn:x=>x+1},l2:{label:'y=−x+1',fn:x=>-x+1},l3:{label:'y=2x−1',fn:x=>2*x-1},l4:{label:'y=x−2',fn:x=>x-2},
    q1:{label:'y=x²−4',fn:x=>x*x-4},q2:{label:'y=−x²+4',fn:x=>-x*x+4},q3:{label:'y=(x−2)²−1',fn:x=>(x-2)**2-1},q4:{label:'y=(x+2)²−1',fn:x=>(x+2)**2-1},q5:{label:'y=x²−6x+5',fn:x=>x*x-6*x+5},
    a1:{label:'y=|x|−2',fn:x=>Math.abs(x)-2},a2:{label:'y=−|x|+2',fn:x=>-Math.abs(x)+2},a3:{label:'y=|x+2|',fn:x=>Math.abs(x+2)},a4:{label:'y=|x−2|',fn:x=>Math.abs(x-2)},
    c1:{label:'y=−2x+1',fn:x=>-2*x+1},c2:{label:'y=x²+1',fn:x=>x*x+1},c3:{label:'y=−x²−1',fn:x=>-x*x-1},c4:{label:'y=2',fn:x=>2}
  };
  let graphPage=0;
  const QUESTIONS = [
    {id:'g01',mode:'choose',expr:'f(x)=x^2-4',options:['q1','q2','q3','q4'],correct:0,why:'O coeficiente de x² é positivo: a parábola abre para cima. O vértice é (0, −4).'},
    {id:'g02',mode:'match',expr:'f(x)=2x-1',options:['l3'],correct:0,why:'Quando x=0, a função vale −1. Quando x aumenta uma unidade, y aumenta duas.'},
    {id:'g03',mode:'choose',expr:'f(x)=-x+1',options:['l1','l2','l3','l4'],correct:1,why:'O coeficiente angular é −1; a reta desce e encontra o eixo vertical em 1.'},
    {id:'g04',mode:'match',expr:'f(x)=x^2-4',options:['q2'],correct:1,why:'A função x²−4 abre para cima, mas o gráfico mostrado abre para baixo.'},
    {id:'g05',mode:'choose',expr:'f(x)=|x|-2',options:['a2','a3','a1','a4'],correct:2,why:'O módulo gera um V aberto para cima, com ponta no ponto (0, −2).'},
    {id:'g06',mode:'match',expr:'f(x)=-x^2+4',options:['q2'],correct:0,why:'O sinal negativo diante de x² gera parábola voltada para baixo, com vértice em (0, 4).'},
    {id:'g07',mode:'choose',expr:'f(x)=(x-2)^2-1',options:['q4','q1','q2','q3'],correct:3,why:'A forma (x−2)²−1 desloca a parábola duas unidades para a direita e uma para baixo.'},
    {id:'g08',mode:'match',expr:'f(x)=x+1',options:['l2'],correct:1,why:'A função x+1 é crescente; a reta mostrada é decrescente.'},
    {id:'g09',mode:'choose',expr:'f(x)=-|x|+2',options:['a1','a2','a3','a4'],correct:1,why:'O sinal negativo inverte o V para baixo. O ponto mais alto é (0, 2).'},
    {id:'g10',mode:'choose',expr:'f(x)=-2x+1',options:['l1','c1','l2','l3'],correct:1,why:'O gráfico cruza y em 1 e desce 2 unidades quando x cresce uma.'},
    {id:'g11',mode:'match',expr:'f(x)=x^2+1',options:['c2'],correct:0,why:'Como x² nunca é negativo, o menor valor da função é 1 em x=0.'},
    {id:'g12',mode:'choose',expr:'f(x)=-x^2-1',options:['q1','c2','q2','c3'],correct:3,why:'A parábola abre para baixo e seu ponto mais alto fica em (0, −1).'}
  ];
  function plot(key,tag){
    const f=F[key];if(!f)throw Error('Função gráfica desconhecida');
    const uid='ex3-'+tag.replace(/[^a-z0-9-]/gi,'-');
    const mx=x=>160+x*31, my=y=>116-y*16;
    let d='';for(let i=0;i<=160;i++){const x=-4+8*i/160,y=f.fn(x);if(Number.isFinite(y))d+=(d?' L':'M')+mx(x).toFixed(2)+' '+my(y).toFixed(2);}
    const grid=[];for(let i=-4;i<=4;i++)grid.push(`<line x1="${mx(i)}" x2="${mx(i)}" y1="16" y2="216"/><text x="${mx(i)}" y="228" text-anchor="middle">${i}</text>`);
    for(let i=-6;i<=6;i+=2)grid.push(`<line x1="36" x2="284" y1="${my(i)}" y2="${my(i)}"/><text x="30" y="${my(i)+3}" text-anchor="end">${i}</text>`);
    return `<svg class="ex3-plot" viewBox="0 0 320 240" role="img" aria-label="Gráfico cartesiano com eixos x e y; curva candidata para análise"><defs><clipPath id="${uid}"><rect x="36" y="16" width="248" height="200"/></clipPath></defs><g class="ex3-grid">${grid.join('')}</g><path class="ex3-axis" d="M36 116H284 M160 16V216"/><path clip-path="url(#${uid})" d="${d}" class="ex3-curve"/><text x="295" y="112" class="ex3-axis-label">x</text><text x="167" y="12" class="ex3-axis-label">y</text></svg>`;
  }
  function normalizeGraph(raw){
    const out={};if(!raw||typeof raw!=='object'||Array.isArray(raw))return out;
    for(const q of QUESTIONS){const a=raw[q.id];if(!a||a.version!==V||!Number.isInteger(a.choice)||a.choice<0||a.choice>=(q.mode==='match'?2:4))continue;
      out[q.id]={version:V,choice:a.choice,correct:a.choice===q.correct};}
    return out;
  }
  function displayQuestion(q,index){
    const prev=state.graphAnswers?.[q.id];const buttons=q.mode==='match'?['Sim, corresponde','Não corresponde'].map((v,i)=>`<button type="button" class="ex3-answer ${prev?(i===q.correct?'correct':i===prev.choice?'incorrect':''):''}" data-graph-answer="${q.id}" data-graph-choice="${i}" ${prev?'disabled':''}>${esc(v)}</button>`).join(''):
      q.options.map((k,i)=>`<button type="button" class="ex3-option ${prev?(i===q.correct?'correct':i===prev.choice?'incorrect':''):''}" data-graph-answer="${q.id}" data-graph-choice="${i}" aria-label="Gráfico ${'ABCD'[i]}" ${prev?'disabled':''}><strong>Alternativa ${'ABCD'[i]}</strong>${plot(k,q.id+'-'+i)}</button>`).join('');
    const pictured=q.mode==='match'?`<div class="ex3-single">${plot(q.options[0],q.id+'-single')}</div>`:'';
    const feedback=prev?`<div class="feedback show ${prev.correct?'good':'bad'}"><strong>${prev.correct?'Correto!':'Vamos compreender o gráfico.'}</strong>${esc(q.why)}</div>`:'';
    return `<article class="study-card ex3-graph-question" id="${q.id}"><div class="ex3-label">Questão ${index+1} de ${QUESTIONS.length} · ${q.mode==='match'?'Correspondência':'Escolha entre quatro gráficos'}</div><h3>${q.mode==='match'?'O gráfico representa a função?':'Qual gráfico corresponde à função?'}</h3><div class="ex3-formula">\\[${q.expr}\\]</div>${pictured}<div class="${q.mode==='match'?'ex3-answer-row':'ex3-options'}">${buttons}</div>${feedback}</article>`;
  }
  function renderGraphs(){
    const done=Object.keys(normalizeGraph(state.graphAnswers)).length;
    const right=Object.values(normalizeGraph(state.graphAnswers)).filter(a=>a.correct).length;
    const step=3,start=graphPage*step,segment=QUESTIONS.slice(start,start+step);
    const el=document.getElementById('view');el.innerHTML=`<div class="crumbs"><button data-topic="inicio">Início</button><span>/</span><span>Laboratório de gráficos</span></div><div class="eyebrow">Matemática · Visualização leve</div><h1>Laboratório de gráficos</h1><p class="lead">Observe a função e compare-a com os gráficos. Todos usam a mesma escala. Primeiro analise a inclinação, o ponto inicial e a forma da curva.</p><div class="callout"><div class="callout-icon">🧠</div><div><strong>Antes de começar</strong><p><strong>x</strong> é o eixo horizontal; <strong>y</strong> é o eixo vertical. O gráfico mostra os pares (x, f(x)). Uma reta crescente sobe, e o sinal de x² indica a abertura da parábola. Fórmulas sem manipulação interativa.</p></div></div><div class="ex3-score">${done}/${QUESTIONS.length} respondidas · ${right} acertos. Essas questões têm progresso próprio e não alteram os 325 IDs nem os XP existentes.</div>${segment.map((q,i)=>displayQuestion(q,start+i)).join('')}<div class="quick-links"><button class="btn" data-ex3-page="-1" ${graphPage===0?'disabled':''}>← Anteriores</button><span class="muted small">Página ${graphPage+1} de ${Math.ceil(QUESTIONS.length/step)}</span><button class="btn primary" data-ex3-page="1" ${start+step>=QUESTIONS.length?'disabled':''}>Próximas →</button></div><div class="quick-links"><button class="btn" data-topic="funcoes">← Revisar Álgebra e Funções</button><button class="btn" data-action="ex3-reset">Refazer gráficos</button></div>`;
    renderMath(el);
  }
  // Um gráfico complementar pode ser visto após responder a uma questão tradicional.
  // Não mostramos previamente o vértice quando a pergunta pede esse valor.
  const previousQuestion=renderQuestion;
  renderQuestion=function(t,q,i){
    const original=previousQuestion(t,q,i);
    if(t.id!=='funcoes'||i!==2)return original;
    const answered=!!(state.answers[t.id]||[])[i];
    if(!answered)return original;
    return original.replace('</article>',`<div class="ex3-question-viz"><button class="btn small-btn" type="button" data-ex3-toggle="funcoes-2" aria-expanded="false">📉 Visualizar gráfico da função</button><div class="ex3-question-graphic" hidden>${plot('q5','funcoes-original-2')}<p class="muted small">A parábola abre para cima e possui vértice em (3, −4). O eixo horizontal representa x; o vertical, f(x).</p></div></div></article>`);
  };
  const oldTopic=renderTopic;
  renderTopic=function(t){oldTopic(t);decorateTopic(t);};
  const oldNav=renderNav;
  renderNav=function(){oldNav();const nav=document.getElementById('mainNav');nav?.insertAdjacentHTML('beforeend',`<div class="side-label">Interpretação visual</div><button class="nav-btn ${currentView==='graficos'?'active':''}" data-topic="graficos"><span class="nav-icon">📉</span><span>Laboratório de gráficos</span></button>`);};
  const oldApp=renderApp;
  renderApp=function(){if(currentView==='graficos'){renderNav();renderStats();renderGraphs();document.body.classList.remove('sidebar-open');document.getElementById('menuToggle').setAttribute('aria-expanded','false');}else oldApp();};
  const oldNavigate=navigate;
  navigate=function(id){if(id==='graficos'){graphPage=0;currentView=id;searchTerm='';document.getElementById('searchInput').value='';renderApp();window.scrollTo({top:0,behavior:'smooth'});document.getElementById('view').focus({preventScroll:true});}else oldNavigate(id);};
  const oldDashboard=renderDashboard;
  renderDashboard=function(){oldDashboard();const hero=document.querySelector('.hero-actions');if(hero&&!hero.querySelector('[data-topic="graficos"]'))hero.insertAdjacentHTML('beforeend','<button class="btn" data-topic="graficos">📉 Praticar com gráficos</button>');};
  const oldValidate=elValidateBackup;
  elValidateBackup=function(value){const parsed=oldValidate(value);parsed.newState.graphAnswers=normalizeGraph(value.storage?.[STORAGE_KEY]?.graphAnswers);return parsed;};
  state.graphAnswers=normalizeGraph(state.graphAnswers);
  // Cópia única de segurança antes de gravar dados desta versão, sem modificar o registro antigo.
  try{const backupKey='exataslab-pre-fundacao-3';if(!localStorage.getItem(backupKey)){
    const old=localStorage.getItem(STORAGE_KEY);if(old)localStorage.setItem(backupKey,old);
  }}catch(err){console.warn('Cópia preventiva indisponível. Exporte um backup JSON.',err);}
  function recordGraphActivity(correct){
    const day=window.__exataslabLearning?.dayKey?.();if(!day)return;
    const hist=state.dailyHistory||{};const row=hist[day]||{quiz:0,quizRight:0,practice:0,practiceRight:0,reading:0,readingQuestions:0,readingRight:0};
    row.practice=Math.min(10000,(row.practice||0)+1);if(correct)row.practiceRight=Math.min(10000,(row.practiceRight||0)+1);
    hist[day]=row;state.dailyHistory=hist;
  }
  document.addEventListener('click',event=>{
    const paging=event.target.closest('[data-ex3-page]');if(paging){const direction=Number(paging.dataset.ex3Page);if(![-1,1].includes(direction))return;graphPage=Math.min(Math.ceil(QUESTIONS.length/3)-1,Math.max(0,graphPage+direction));renderGraphs();window.scrollTo({top:0,behavior:'smooth'});return;}
    const toggle=event.target.closest('[data-ex3-toggle]');if(toggle){const panel=toggle.nextElementSibling;panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden));return;}
    const btn=event.target.closest('[data-graph-answer]');if(btn){const q=QUESTIONS.find(x=>x.id===btn.dataset.graphAnswer),choice=Number(btn.dataset.graphChoice);
      if(!q||!Number.isInteger(choice)||choice<0||choice>=(q.mode==='match'?2:4)||state.graphAnswers[q.id])return;
      state.graphAnswers[q.id]={version:V,choice,correct:choice===q.correct};recordGraphActivity(choice===q.correct);saveState();renderGraphs();document.getElementById(q.id)?.scrollIntoView({block:'center'});showToast(choice===q.correct?'Resposta correta!':'Veja a explicação e compare as curvas.');return;
    }
    const reset=event.target.closest('[data-action="ex3-reset"]');if(reset){if(!window.confirm('Refazer as 12 questões gráficas? O progresso dessa atividade será reiniciado.'))return;state.graphAnswers={};saveState();renderGraphs();showToast('Questões gráficas reiniciadas.');}
  });
  // Exporta metadados para testes. Nunca expõe dados privados do usuário.
  window.__exataslabGraphLab={questions:QUESTIONS,functions:F,normalizeGraph,plot,starterCount:Object.keys(STARTERS).length};
  const style=document.createElement('style');style.textContent=`
    .ex3-starter .ex3-text{padding:4px 4px 0}.ex3-starter .ex3-text p{line-height:1.7}.ex3-formula{overflow-x:auto;max-width:100%;padding:12px 5px;margin:9px 0;border-radius:12px;background:var(--panel-2);text-align:center}
    .ex3-formula .katex-display{margin:.45em 0}.ex3-starter ol{margin:12px 0 10px;padding-left:25px;line-height:1.8}.ex3-starter li{padding-left:5px}.ex3-starter details,.ex3-gloss details,#teoria details{border:1px solid var(--border);border-radius:10px;background:var(--panel-2);padding:11px 13px;margin:9px 0;min-width:0}.ex3-starter summary,.ex3-gloss summary,#teoria summary{cursor:pointer;font-weight:700;font-size:.85rem}.ex3-starter details p,.ex3-gloss details p{margin:10px 0 4px;font-size:.83rem;line-height:1.7}.ex3-gloss-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}.ex3-gloss-grid details{margin:0}.ex3-gloss-grid summary{overflow-wrap:anywhere}
    #teoria .theory-content section{margin:0!important}#teoria .theory-content details{margin-top:8px}#teoria .theory-content details>p{line-height:1.8}
    .ex3-question-viz{margin-top:11px}.ex3-question-graphic{max-width:440px;margin-top:10px;border:1px solid var(--border);padding:10px;border-radius:12px}.ex3-question-graphic[hidden]{display:none}    .ex3-call{margin:16px 0}.ex3-call p{margin:8px 0 12px;color:var(--muted)}.ex3-score{font-size:.85rem;margin:19px 0;color:var(--muted)}.ex3-label{color:var(--muted);font-size:.73rem;font-weight:800;margin-bottom:8px}.ex3-graph-question{margin:14px 0}.ex3-graph-question h3{font-size:1rem}.ex3-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.ex3-answer-row{display:flex;gap:10px;flex-wrap:wrap}
    .ex3-option,.ex3-answer{cursor:pointer;min-width:0;text-align:left;border:1px solid var(--border);border-radius:12px;padding:11px;background:var(--panel-2);color:var(--text)}.ex3-option{display:flex;flex-direction:column;gap:4px}.ex3-option strong{font-size:.77rem}.ex3-answer{flex:1;font-size:.84rem}.ex3-option:hover:not(:disabled),.ex3-answer:hover:not(:disabled){border-color:var(--accent)}.ex3-option.correct,.ex3-answer.correct{border:2px solid var(--green)}.ex3-option.incorrect,.ex3-answer.incorrect{border:2px solid var(--red)}.ex3-option:disabled,.ex3-answer:disabled{cursor:default}.ex3-plot{display:block;max-width:100%;height:auto;aspect-ratio:4/3}.ex3-grid line{stroke:var(--muted);stroke-opacity:.18;stroke-width:.7}.ex3-grid text{font-size:10px;fill:var(--muted)}.ex3-axis{stroke:var(--text);stroke-opacity:.6;stroke-width:1.2;fill:none}.ex3-curve{stroke:var(--accent);stroke-width:2.7;fill:none;stroke-linecap:round;stroke-linejoin:round}.ex3-axis-label{font-size:12px;fill:var(--text)}.ex3-single{max-width:440px;margin:12px auto}
    .ex3-formula,.formula,.formula-card,.study-body .katex-display{max-width:100%;overflow-x:auto;overflow-y:hidden}.ex3-graph-question .feedback{margin-top:16px}
    @media(max-width:600px){.ex3-gloss-grid{grid-template-columns:1fr}.ex3-options{grid-template-columns:1fr;gap:7px}.ex3-option{padding:5px}.ex3-option strong{font-size:.7rem}.ex3-graph-question{padding:12px}.ex3-answer-row{display:grid;grid-template-columns:1fr}}
    `;document.head.appendChild(style);
  saveState();renderApp();
})();
