/* ExatasLab · Biblioteca do Conhecimento + Minha Evolução · 2026-10-28
   Módulo progressivo: preserva as 325 questões e o esquema do progresso existente.
   Os dados ficam no `state` do ExatasLab e no backup JSON já existente. */
(() => {
  'use strict';
  const BOOKS = [
    {
      id:'zero',title:'O zero: como representar o vazio?',kind:'Notas Históricas',level:1,minutes:5,area:'Matemática',icon:'◯',
      description:'Do lugar vazio no número ao zero como objeto da aritmética.',
      sources:[{title:'MacTutor — Zero',url:'https://mathshistory.st-andrews.ac.uk/HistTopics/Zero/'},{title:'Bhāvanā — Mathematics in India',url:'https://bhavana.org.in/mathematics-in-india-3/'}],
      paragraphs:[
        'Imagine escrever o número 205 sem o algarismo zero. Seria difícil distinguir duzentos e cinco de vinte e cinco se dependêssemos apenas da posição dos demais símbolos. Em um sistema de valor posicional, a posição de cada algarismo muda quanto ele representa. Um sinal para uma posição vazia evita ambiguidades.',
        'A história do zero não se resume a uma pessoa que, em um único momento, o inventou. Diferentes culturas usaram marcas para posições vazias. Os babilônios desenvolveram sinais posicionais, e tradições matemáticas na Índia contribuíram para transformar o zero em um número que participa dos cálculos.',
        'No século VII, o matemático indiano Brahmagupta registrou regras para operações envolvendo zero e números negativos. Seu tratado de 628 é um marco documentado dessa transformação. Nem todas as regras antigas estavam completas ou eram equivalentes às usadas hoje: em particular, a divisão por zero exigiu esclarecimentos posteriores.',
        'Hoje distinguimos duas funções: o zero marca uma posição vazia em números como 205 e também expressa uma quantidade nula em operações como 7 − 7 = 0. Essa dupla função simplificou o registro de números, a aritmética e, séculos depois, o desenvolvimento de outros sistemas de cálculo.'
      ],
      questions:[
        {id:'z1',q:'Em 205, qual é a função posicional do zero?',options:['Indicar que não há dezenas','Indicar que não há centenas','Multiplicar o número por dez','Representar uma unidade'],correct:0,paragraph:0,why:'O zero ocupa a posição das dezenas, diferenciando 205 de outros números.'},
        {id:'z2',q:'Qual afirmação descreve melhor a origem do zero?',options:['Ele foi criado de uma vez por uma única pessoa','Surgiu apenas com computadores','Sua história envolve diferentes culturas e etapas','Foi criado exclusivamente para a geometria'],correct:2,paragraph:1,why:'Há uma evolução histórica de marcadores posicionais até o zero usado na aritmética.'},
        {id:'z3',q:'Por que Brahmagupta é citado nessa história?',options:['Por inventar o sistema binário moderno','Por registrar regras aritméticas com zero no século VII','Por construir o primeiro computador','Por propor as leis de Newton'],correct:1,paragraph:2,why:'Brahmagupta sistematizou operações com zero e negativos em um tratado de 628.'}
      ]
    },
    {
      id:'euclides',title:'Euclides e a arte de demonstrar',kind:'Relatos Científicos',level:2,minutes:9,area:'Matemática',icon:'△',
      description:'Por que uma demonstração vale mais do que muitos exemplos?',
      sources:[{title:'MacTutor — Euclid',url:'https://mathshistory.st-andrews.ac.uk/Biographies/Euclid/'},{title:'MacTutor — Euclid’s definitions',url:'https://mathshistory.st-andrews.ac.uk/HistTopics/Euclid_definitions/'}],
      paragraphs:[
        'Na matemática, observar que uma regra funciona em cinco desenhos é interessante, mas não prova que funcionará em todos. Uma demonstração procura explicar por que um resultado decorre de hipóteses estabelecidas. Essa distinção foi decisiva para a maneira como a geometria passou a ser ensinada.',
        'Euclides viveu aproximadamente no período helenístico, associado à cidade de Alexandria. Sabemos menos sobre sua vida pessoal do que sobre sua obra. Atribuir a ele toda a invenção da geometria seria incorreto: diversos resultados já circulavam entre matemáticos anteriores.',
        'A grande contribuição de Os Elementos foi organizar conhecimentos em uma sequência de definições, postulados, noções comuns e proposições demonstradas. Em vez de apresentar somente receitas, a obra encadeou argumentos de modo que resultados posteriores dependessem de passos anteriores.',
        'Entre seus postulados estão a possibilidade de traçar uma reta ligando dois pontos e a construção de círculos com centro e raio dados. Um postulado não é uma conclusão demonstrada dentro do sistema: ele funciona como ponto de partida. A partir dessas premissas, provas são construídas.',
        'Esse método também tem limites: historiadores e matemáticos identificaram pressupostos não explicitados no texto original. A reflexão sobre tais lacunas contribuiu para o aperfeiçoamento da linguagem formal e, muito depois, para o estudo de geometrias não euclidianas.'
      ],
      questions:[
        {id:'e1',q:'Por que vários exemplos não substituem uma demonstração?',options:['Porque exemplos usam números','Porque não cobrem necessariamente todos os casos','Porque desenhos são sempre falsos','Porque provas não têm hipóteses'],correct:1,paragraph:0,why:'Uma prova deve justificar o resultado em todos os casos abrangidos por suas hipóteses.'},
        {id:'e2',q:'Onde Euclides é historicamente associado ao ensino de matemática?',options:['Alexandria','Paris','Londres','Kyoto'],correct:0,paragraph:1,why:'As fontes o associam à atividade matemática em Alexandria.'},
        {id:'e3',q:'Qual é uma característica central de Os Elementos?',options:['A ausência de definições','A organização dedutiva de proposições','A invenção das calculadoras','O uso exclusivo de experimentos'],correct:1,paragraph:2,why:'A obra parte de definições e postulados para chegar a proposições demonstradas.'},
        {id:'e4',q:'O que é um postulado no sistema apresentado?',options:['Um resultado provado por medições','Uma regra de ortografia','Uma hipótese inicial aceita no sistema','Uma conclusão que depende de todas as outras'],correct:2,paragraph:3,why:'Postulados são pontos de partida das demonstrações, não conclusões já provadas.'}
      ]
    },
    {
      id:'algebra',title:'Al-Khwarizmi e o nascimento da álgebra',kind:'Crônicas do Conhecimento',level:3,minutes:13,area:'Matemática',icon:'x',
      description:'A solução organizada de equações antes da notação simbólica moderna.',
      sources:[{title:'MacTutor — Al-Khwarizmi',url:'https://mathshistory.st-andrews.ac.uk/Biographies/Al-Khwarizmi/'}],
      paragraphs:[
        'Hoje escrevemos x + 5 = 12 e, quase sem pensar, concluímos que x = 7. Mas a linguagem simbólica usada atualmente demorou muitos séculos para se consolidar. Antes dela, problemas sobre heranças, comércio e medições eram frequentemente descritos e resolvidos em palavras.',
        'No século IX, o estudioso Muhammad ibn Musa al-Khwarizmi trabalhou em Bagdá, em um ambiente intelectual de traduções e debates. Sua obra sobre cálculo por restauração e balanceamento ajudou a organizar procedimentos sistemáticos para encontrar quantidades desconhecidas.',
        'A palavra álgebra tem relação com al-jabr, expressão presente no título de sua obra. Naquele contexto, o procedimento ajudava a transformar equações removendo quantidades subtraídas. O termo al-muqabala se relaciona ao balanceamento de termos semelhantes nos dois lados.',
        'Para compreender a ideia, considere x + 5 = 12. Se retirarmos 5 de ambos os lados, a igualdade permanece: x = 7. Essa ilustração usa símbolos modernos, não a escrita original de al-Khwarizmi, mas evidencia a lógica de manter equivalência entre duas expressões.',
        'O matemático também recorreu a raciocínios geométricos para justificar soluções de equações quadráticas. A álgebra de sua época não tratava todos os tipos de número ou todas as equações exatamente como fazemos hoje; é mais fiel vê-la como uma etapa importante de uma longa tradição.',
        'Outra herança linguística é a palavra algoritmo, relacionada à forma latina de seu nome. A associação reflete a difusão de métodos de cálculo, e não significa que uma única pessoa tenha inventado todos os algoritmos da história.'
      ],
      questions:[
        {id:'a1',q:'Qual recurso ainda não estava consolidado nos cálculos antigos?',options:['A contagem de objetos','A escrita simbólica moderna','A comparação de quantidades','O uso de problemas cotidianos'],correct:1,paragraph:0,why:'A notação com símbolos como x e = foi padronizada muito depois.'},
        {id:'a2',q:'Em que cidade al-Khwarizmi desenvolveu parte importante de seu trabalho?',options:['Alexandria','Roma','Bagdá','Lisboa'],correct:2,paragraph:1,why:'Al-Khwarizmi trabalhou no ambiente intelectual de Bagdá.'},
        {id:'a3',q:'Qual termo histórico está relacionado à origem da palavra álgebra?',options:['Al-jabr','Geometria','Calculus','Atomos'],correct:0,paragraph:2,why:'Al-jabr é um dos termos presentes no título de seu tratado de álgebra.'},
        {id:'a4',q:'Ao subtrair 5 dos dois lados de x + 5 = 12, preservamos o quê?',options:['A desigualdade','O valor de 12','A equivalência da igualdade','A forma geométrica da equação'],correct:2,paragraph:3,why:'Aplicar a mesma operação aos dois membros preserva a igualdade.'},
        {id:'a5',q:'Qual afirmação sobre a obra de al-Khwarizmi é mais precisa?',options:['Só empregava símbolos modernos','Usava também justificativas geométricas','Eliminou a necessidade de demonstrar','Inventou todos os algoritmos'],correct:1,paragraph:4,why:'Seu trabalho combinou procedimentos algébricos e argumentos geométricos.'}
      ]
    },
    {
      id:'faraday',title:'Faraday: produzir eletricidade com movimento',kind:'Crônicas do Conhecimento',level:3,minutes:14,area:'Física',icon:'⚡',
      description:'O experimento que ajudou a abrir caminho para os geradores.',
      sources:[{title:'Royal Institution — Ring-coil apparatus',url:'https://www.rigb.org/explore-science/explore/collection/michael-faradays-ring-coil-apparatus'},{title:'Royal Institution — History of research',url:'https://www.rigb.org/explore-science/explore/collection/history-research-ri'}],
      paragraphs:[
        'A eletricidade e o magnetismo pareciam fenômenos diferentes para muitas pessoas no início do século XIX. Experimentos demonstraram, porém, que correntes elétricas produzem efeitos magnéticos. A pergunta seguinte era fascinante: um efeito magnético também poderia produzir eletricidade?',
        'Michael Faraday trabalhou na Royal Institution, em Londres, realizando experiências e registrando resultados. Em 1821, seus trabalhos sobre rotações eletromagnéticas mostraram ligações entre corrente elétrica, magnetismo e movimento.',
        'Em 29 de agosto de 1831, Faraday realizou um experimento célebre com um anel de ferro e duas bobinas de fio. Ao ligar ou desligar a corrente em uma bobina, detectou na outra um efeito elétrico momentâneo. O que importava era a mudança do estado magnético.',
        'Esse resultado é associado à indução eletromagnética. Em linguagem moderna, uma variação do fluxo magnético através de um circuito pode induzir uma força eletromotriz. Não basta, em geral, manter um fluxo constante: a mudança é fundamental no fenômeno descrito pela lei de Faraday.',
        'Mais tarde, experiências com movimento de ímãs e circuitos ajudaram a desenvolver geradores. Uma usina elétrica atual pode converter energia mecânica em elétrica utilizando esse princípio, embora a engenharia envolva muito mais componentes.',
        'O caso de Faraday ensina algo sobre método científico: perguntas claras, experimentos controlados, registros e revisão de hipóteses podem revelar relações invisíveis à observação cotidiana.'
      ],
      questions:[
        {id:'f1',q:'Qual pergunta orientou parte importante dessas pesquisas?',options:['Se gravidade produz calor','Se magnetismo pode gerar eletricidade','Se luz é uma substância','Se gelo conduz som'],correct:1,paragraph:0,why:'A relação inversa entre magnetismo e eletricidade motivava os experimentos.'},
        {id:'f2',q:'Em que instituição Faraday desenvolveu seus experimentos?',options:['Royal Institution','Museu do Louvre','Academia de Atenas','Universidade de Tóquio'],correct:0,paragraph:1,why:'A Royal Institution, em Londres, foi o centro de seu trabalho.'},
        {id:'f3',q:'O que foi decisivo no experimento do anel de 1831?',options:['Manter a corrente eternamente constante','A variação do estado magnético','Usar uma lâmpada moderna','Aquecer o fio até fundir'],correct:1,paragraph:2,why:'A corrente induzida foi detectada nos momentos de mudança.'},
        {id:'f4',q:'Qual grandeza deve variar para a indução descrita pela lei de Faraday?',options:['A massa do fio','O fluxo magnético através do circuito','A temperatura do planeta','A altura do laboratório'],correct:1,paragraph:3,why:'A taxa de mudança do fluxo magnético está relacionada à força eletromotriz induzida.'},
        {id:'f5',q:'Qual tecnologia se apoia no princípio da indução?',options:['Geradores elétricos','Relógios de areia','Telescópios exclusivamente ópticos','Máquinas de escrever'],correct:0,paragraph:4,why:'Geradores convertem energia mecânica em elétrica explorando indução.'},
        {id:'f6',q:'Qual é uma lição metodológica desse episódio?',options:['Experimentos dispensam registros','Registrar e testar hipóteses é importante','Uma observação basta para todas as leis','Perguntas são inúteis na ciência'],correct:1,paragraph:5,why:'A investigação combinou perguntas, testes e documentação.'}
      ]
    },
    {
      id:'calculo',title:'Newton, Leibniz e a linguagem da mudança',kind:'Ensaios Científicos',level:4,minutes:19,area:'Matemática e Física',icon:'∫',
      description:'Do movimento à área sob curvas, com contribuições que se cruzaram.',
      sources:[{title:'MacTutor — Newton',url:'https://mathshistory.st-andrews.ac.uk/Biographies/Newton/'},{title:'MacTutor — Leibniz',url:'https://mathshistory.st-andrews.ac.uk/Biographies/Leibniz/'}],
      paragraphs:[
        'Quando um objeto se move, sua posição muda a cada instante. Quando uma população cresce, a velocidade desse crescimento também pode mudar. A matemática precisou desenvolver uma linguagem adequada para fenômenos que não ficam parados.',
        'Durante o século XVII, diversos pensadores investigaram tangentes, áreas, infinitésimos e movimento. Isaac Newton e Gottfried Wilhelm Leibniz deram contribuições especialmente importantes ao desenvolvimento do cálculo, por caminhos parcialmente independentes.',
        'Newton estudou quantidades variáveis no contexto de problemas físicos e do movimento. A ideia de taxa de variação ajuda a descrever a velocidade instantânea: não apenas quanto um objeto andou em um intervalo longo, mas como sua posição muda em um momento específico.',
        'Leibniz desenvolveu uma notação que se mostrou extremamente influente. Símbolos como dx e o sinal de integral ∫ ajudam a representar operações com variações e acumulações. Essa notação evoluiu e continua presente em livros de cálculo.',
        'A derivada está associada à taxa de variação local. Por exemplo, se uma distância é dada por s(t) = t², então sua taxa de variação instantânea é representada por s′(t) = 2t. Não é apenas uma regra de manipulação: a expressão descreve como o crescimento muda com o tempo.',
        'A integral está associada a acumulações, como áreas e quantidades somadas continuamente. No mesmo contexto do movimento, conhecer uma velocidade variável permite reconstruir deslocamentos por meio de uma integral adequada.',
        'O teorema fundamental do cálculo estabelece uma conexão entre derivação e integração sob condições apropriadas. Isso permite resolver muitos problemas de acumulação por meio de antiderivadas e dá unidade a duas perguntas: como algo varia e quanto se acumulou.',
        'A disputa histórica entre defensores de Newton e Leibniz sobre prioridade foi intensa. Hoje é mais adequado reconhecer múltiplas contribuições e distinguir desenvolvimento conceitual, publicação, notação e influência, em vez de reduzir a história a uma competição com um único vencedor.'
      ],
      questions:[
        {id:'c1',q:'Qual tipo de fenômeno motivou novas técnicas matemáticas?',options:['Apenas figuras estáticas','Mudanças e movimentos','Somente a classificação de plantas','A impossibilidade de medir áreas'],correct:1,paragraph:0,why:'O cálculo foi importante para estudar variações e acumulações.'},
        {id:'c2',q:'Qual descrição histórica é mais cuidadosa?',options:['Newton e Leibniz contribuíram por caminhos parcialmente independentes','Só Newton estudava movimento','Leibniz não trabalhou com cálculo','O cálculo foi inventado em um único dia'],correct:0,paragraph:1,why:'A história envolve trabalhos anteriores e contribuições de ambos.'},
        {id:'c3',q:'A taxa de variação instantânea de uma posição está relacionada a quê?',options:['À massa total','À velocidade instantânea','À área de um quadrado','À densidade de um material'],correct:1,paragraph:2,why:'Velocidade instantânea é a taxa local de mudança da posição no tempo.'},
        {id:'c4',q:'Qual símbolo está associado à notação de integração?',options:['∫','÷','⊥','≈'],correct:0,paragraph:3,why:'O sinal ∫ foi parte da notação influente desenvolvida por Leibniz.'},
        {id:'c5',q:'Se s(t) = t², qual é sua taxa de variação s′(t)?',options:['t','2t','t³','2'],correct:1,paragraph:4,why:'A derivada da função t² é 2t.'},
        {id:'c6',q:'A integral é frequentemente interpretada como um modo de calcular:',options:['Apenas médias aritméticas','Acumulações contínuas','Somente números primos','Exclusivamente ângulos'],correct:1,paragraph:5,why:'Integrais permitem calcular áreas e outras quantidades acumuladas.'},
        {id:'c7',q:'Qual é a importância do teorema fundamental do cálculo?',options:['Separar completamente derivadas de integrais','Conectar derivação e integração','Proibir aplicações físicas','Substituir todos os axiomas geométricos'],correct:1,paragraph:6,why:'O teorema articula processos de variação e acumulação.'}
      ]
    },
    {
      id:'noether',title:'Emmy Noether: a simetria e as leis de conservação',kind:'Estudos Aprofundados',level:5,minutes:25,area:'Matemática e Física',icon:'◇',
      description:'Uma ponte entre simetrias contínuas e grandezas conservadas.',
      sources:[{title:'Johns Hopkins University Press — Emmy Noether’s Wonderful Theorem',url:'https://www.press.jhu.edu/books/title/11438/emmy-noethers-wonderful-theorem'},{title:'MacTutor — Emmy Noether',url:'https://mathshistory.st-andrews.ac.uk/Biographies/Noether_Emmy/'}],
      paragraphs:[
        'Uma simetria costuma lembrar um desenho que permanece igual ao ser refletido. Na física, o conceito pode ser mais abstrato: uma descrição matemática apresenta simetria quando certas transformações preservam algo essencial de sua estrutura.',
        'Emmy Noether foi uma matemática alemã cujos trabalhos transformaram a álgebra abstrata e a física matemática. Em 1918, publicou resultados que ligaram simetrias contínuas a leis de conservação em teorias formuladas com um princípio variacional.',
        'Para compreender a intuição, imagine realizar um experimento hoje e amanhã nas mesmas condições. Se as leis que o descrevem não dependem explicitamente do instante escolhido, falamos de uma simetria por translação no tempo, no contexto adequado.',
        'O primeiro teorema de Noether relaciona simetrias contínuas de uma ação a correntes ou quantidades conservadas. Uma consequência clássica é a ligação entre invariância temporal e conservação de energia, desde que as hipóteses do sistema sejam atendidas.',
        'Da mesma forma, quando as leis são invariantes sob translações espaciais, surge uma conexão com conservação do momento linear. A invariância sob rotações espaciais se associa à conservação do momento angular. Esses exemplos não substituem a demonstração formal, mas mostram o alcance da ideia.',
        'Uma lei de conservação não afirma que toda quantidade permanece igual em qualquer situação. É preciso definir qual é o sistema, suas interações e quais transformações deixam a ação invariável. Se o sistema troca energia com o exterior, por exemplo, a energia de uma parte pode variar.',
        'O segundo teorema de Noether trata de simetrias com funções arbitrárias como parâmetros, importantes em teorias com invariâncias locais. Ele é mais técnico e não deve ser confundido com a correspondência simples entre uma simetria global e uma quantidade conservada.',
        'A obra de Noether foi realizada em uma época marcada por barreiras institucionais impostas a mulheres na academia. Reconhecer sua contribuição também ajuda a compreender que o avanço científico depende de oportunidades de participação, discussão e formação.',
        'Ao estudar física, pergunte não apenas qual fórmula usar, mas também quais características do sistema permanecem inalteradas. Essa pergunta aproxima o raciocínio físico do matemático e permite reconhecer estruturas comuns em problemas aparentemente diferentes.'
      ],
      questions:[
        {id:'n1',q:'No contexto físico, simetria pode significar:',options:['Apenas um desenho espelhado','Invariância de aspectos de uma descrição sob transformações','A ausência de movimento','Que todas as forças são iguais'],correct:1,paragraph:0,why:'A simetria física pode ser abstrata e não visual.'},
        {id:'n2',q:'Em que ano Noether publicou os teoremas citados?',options:['1687','1831','1918','2001'],correct:2,paragraph:1,why:'Os trabalhos fundamentais foram publicados em 1918.'},
        {id:'n3',q:'Translação no tempo significa, intuitivamente:',options:['Mudar a unidade de massa','Deslocar o instante de referência','Trocar o eixo x pelo y','Inverter um ímã'],correct:1,paragraph:2,why:'A transformação desloca o instante, mantendo as leis equivalentes sob hipóteses adequadas.'},
        {id:'n4',q:'A invariância temporal está ligada classicamente à conservação de:',options:['Energia','Comprimento de uma régua','Temperatura de qualquer objeto','Número de partículas em todos os processos'],correct:0,paragraph:3,why:'Em sistemas que obedecem às hipóteses, simetria temporal e conservação da energia se relacionam.'},
        {id:'n5',q:'A simetria por translações espaciais está relacionada a:',options:['Conservação do momento linear','Velocidade da luz variável','Conservação de temperatura','Número de lados de polígonos'],correct:0,paragraph:4,why:'Translações espaciais são associadas à conservação do momento linear.'},
        {id:'n6',q:'Por que devemos especificar o sistema ao discutir conservação?',options:['Porque leis nunca se aplicam','Porque trocas com o exterior podem mudar grandezas de uma parte','Porque toda transformação é inválida','Porque simetria exclui experimentos'],correct:1,paragraph:5,why:'Conservação depende do sistema e das condições em análise.'},
        {id:'n7',q:'O segundo teorema de Noether está ligado especialmente a:',options:['Apenas triângulos','Invariâncias locais mais técnicas','A conversão de Celsius em Fahrenheit','A tabela periódica'],correct:1,paragraph:6,why:'O segundo teorema lida com simetrias parametrizadas por funções arbitrárias.'},
        {id:'n8',q:'Além de seus resultados, qual contexto histórico é relevante?',options:['Não havia universidades','Existiam barreiras institucionais a mulheres','Todo pesquisador tinha oportunidades iguais','A matemática deixou de existir'],correct:1,paragraph:7,why:'O trabalho de Noether ocorreu em meio a obstáculos de gênero na academia.'},
        {id:'n9',q:'Qual hábito intelectual resume a leitura?',options:['Memorizar fórmulas sem hipóteses','Buscar o que permanece invariável em um sistema','Evitar comparar modelos','Tratar exemplos como provas gerais'],correct:1,paragraph:8,why:'Analisar invariâncias pode revelar relações profundas entre leis.'}
      ]
    }
  ];

  const STORE_LIMIT=400;
  const $ = (id)=>document.getElementById(id);
  const esc = (value)=>escapeHTML(value);
  const dayKey = (dt=new Date())=>`${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,'0')}-${String(dt.getDate()).padStart(2,'0')}`;
  const blankDay = ()=>({quiz:0,quizRight:0,practice:0,practiceRight:0,reading:0,readingRight:0,readingQuestions:0,revision:0});
  let activeBookId=null;
  let activeReadingPage='catalog';
  let readingMessage='';

  function normalizeReading(raw){
    const out={items:{}};
    if(!raw||typeof raw!=='object'||Array.isArray(raw))return out;
    for(const book of BOOKS){
      const item=raw.items?.[book.id];if(!item||typeof item!=='object')continue;
      const allowedIds=new Set(book.questions.map(q=>q.id));
      const answers={};for(const [id,value] of Object.entries(item.answers||{}))if(allowedIds.has(id)&&value===true)answers[id]=true;
      const attempts={};for(const [id,value] of Object.entries(item.attempts||{}))if(allowedIds.has(id))attempts[id]=Math.max(0,Math.min(10,Math.trunc(Number(value)||0)));
      const ids=Array.isArray(item.questionIds)?[...new Set(item.questionIds.filter(x=>allowedIds.has(x)))]:[];
      out.items[book.id]={readDone:!!item.readDone,completedAt:(Number.isFinite(item.completedAt)&&item.completedAt>0)?item.completedAt:null,answers,attempts,questionIds:ids,quizStarted:!!item.quizStarted};
    }
    // Os capítulos 4.0 são registrados depois deste arquivo ser carregado.
    // Preserve-os temporariamente até que seus gabaritos estejam disponíveis.
    for(const [id,item] of Object.entries(raw.items||{})){
      if(!/^aventuras-das-exatas-cap-0[1-6]$/.test(id)||out.items[id]||!item||typeof item!=='object')continue;
      const answers={};for(const [key,value] of Object.entries(item.answers||{}))if(/^a4-[1-6]-[1-5]$/.test(key)&&value===true)answers[key]=true;
      const attempts={};for(const [key,value] of Object.entries(item.attempts||{}))if(/^a4-[1-6]-[1-5]$/.test(key))attempts[key]=Math.max(0,Math.min(10,Math.trunc(Number(value)||0)));
      out.items[id]={readDone:!!item.readDone,completedAt:Number.isFinite(item.completedAt)&&item.completedAt>0?item.completedAt:null,answers,attempts,
        questionIds:Array.isArray(item.questionIds)?item.questionIds.filter(key=>/^a4-[1-6]-[1-5]$/.test(key)).slice(0,5):[],quizStarted:!!item.quizStarted};
    }
    return out;
  }
  function normalizeDaily(raw){
    const out={};if(!raw||typeof raw!=='object'||Array.isArray(raw))return out;
    for(const [key,entry] of Object.entries(raw).sort(([a],[b])=>a.localeCompare(b)).slice(-STORE_LIMIT)){
      if(!/^\d{4}-\d{2}-\d{2}$/.test(key)||!entry||typeof entry!=='object')continue;
      const row=blankDay();for(const k of Object.keys(row))row[k]=Math.min(10000,Math.max(0,Math.trunc(Number(entry[k])||0)));
      out[key]=row;
    }
    return out;
  }
  function normalize(){state.reading=normalizeReading(state.reading);state.dailyHistory=normalizeDaily(state.dailyHistory);}
  normalize();
  function bookState(book){
    if(!state.reading?.items){normalize();}
    if(!state.reading.items[book.id])state.reading.items[book.id]={readDone:false,completedAt:null,answers:{},attempts:{},questionIds:[],quizStarted:false};
    return state.reading.items[book.id];
  }
  function recordDaily(field,correct){
    if(!state.dailyHistory||typeof state.dailyHistory!=='object')state.dailyHistory={};
    const key=dayKey(),row=state.dailyHistory[key]||blankDay();row[field]=(row[field]||0)+1;
    if(correct===true){const rightKey={quiz:'quizRight',practice:'practiceRight',readingQuestions:'readingRight'}[field];if(rightKey)row[rightKey]=(row[rightKey]||0)+1;}
    state.dailyHistory[key]=row;
    const keys=Object.keys(state.dailyHistory).sort();for(const k of keys.slice(0,Math.max(0,keys.length-STORE_LIMIT)))delete state.dailyHistory[k];
    saveState();
  }
  const titles=['Iniciante','Estudante','Aprendiz','Investigador','Pesquisador','Especialista','Erudito'];
  function profile(){
    const logs=Object.values(state.dailyHistory||{});
    const totals=logs.reduce((a,x)=>{for(const key of Object.keys(a))a[key]+=(x[key]||0);return a;},blankDay());
    const complete=BOOKS.filter(b=>!!state.reading?.items?.[b.id]?.completedAt).length;
    const days=logs.filter(r=>r.quiz+r.practice+r.readingQuestions+r.reading>0).length;
    const points=days*3+complete*7+Math.min(300,totals.quizRight+totals.practiceRight)+totals.readingRight*2;
    const limits=[0,12,35,75,135,220,340];let level=1;for(let i=limits.length-1;i>=0;i--)if(points>=limits[i]){level=i+1;break;}
    return {level,title:titles[level-1],complete,days,points,totals};
  }
  function memoryAdjustment(){
    const r=profile().totals;if(r.readingQuestions<8)return 0;
    const rate=r.readingRight/Math.max(1,r.readingQuestions);
    return rate>=.85?1:rate<.55?-1:0;
  }
  function chooseQuestions(book,item){
    if(item.questionIds.length)return item.questionIds.map(id=>book.questions.find(q=>q.id===id)).filter(Boolean);
    const target=Math.max(3,Math.min(10,book.questions.length,book.questions.length+memoryAdjustment()));
    item.questionIds=book.questions.slice(0,target).map(q=>q.id);
    saveState();return item.questionIds.map(id=>book.questions.find(q=>q.id===id));
  }
  function nextQuestion(book,item){return chooseQuestions(book,item).find(q=>!item.answers[q.id])||null;}
  function score(book,item){const list=chooseQuestions(book,item);return {done:list.filter(q=>item.answers[q.id]).length,total:list.length};}
  function readingCards(){
    // Capítulos de romances ficam exclusivamente na aba Jornadas literárias.
    // Os objetos continuam em BOOKS para manter leitor, respostas e backups existentes.
    const catalogBooks=BOOKS.filter(book=>book.collection!=='serial');
    const p=profile();
    return `<div class="ex-hero"><span class="eyebrow">Leitura ativa · história das ideias</span><h1>Biblioteca do Conhecimento</h1><p class="lead">Conheça as pessoas, descobertas e perguntas que transformaram Matemática e Física. Leia, confirme a conclusão e teste sua memória. Se errar, volte diretamente ao trecho relevante.</p><div class="ex-meta"><span class="pill">${catalogBooks.length} leituras</span><span class="pill">${catalogBooks.filter(book=>!!state.reading?.items?.[book.id]?.completedAt).length} concluída(s)</span><span class="pill">Perfil: ${esc(p.title)}</span></div></div><div class="ex-library">${catalogBooks.map(book=>{const item=bookState(book),done=!!item.completedAt;return `<article class="ex-book"><div class="ex-book-icon">${esc(book.icon)}</div><div class="ex-book-content"><span class="ex-kicker">${esc(book.kind)} · ${esc(book.area)}</span><h2>${esc(book.title)}</h2><p>${esc(book.description)}</p><div class="ex-meta"><span>${book.minutes} min</span><span>${book.questions.length} perguntas possíveis</span><span>${done?'✓ Compreensão concluída':item.readDone?'Leitura confirmada':'Não iniciada'}</span></div></div><button class="btn ${done?'':'primary'}" data-reading-open="${book.id}">${done?'Revisitar':'Ler agora'}</button></article>`}).join('')}</div><p class="ex-footnote">Textos autorais de divulgação histórica, com referências para consulta. Os tempos são estimativas, não cronômetros. Qualquer nível pode ler qualquer texto.</p>`;
  }
  function readingView(book){
    const item=bookState(book),questions=chooseQuestions(book,item),question=nextQuestion(book,item),stats=score(book,item);
    const done=!!item.completedAt;
    const review=item.lastReviewParagraph;
    let action='';
    if(!item.readDone)action='<button class="btn primary" data-reading-finish="'+book.id+'">✓ Confirmar finalização da leitura</button>';
    else if(done)action='<div class="ex-congrats"><strong>Leitura e compreensão concluídas.</strong> Você pode revisitar os trechos quando desejar.</div>';
    else action='<div class="ex-congrats"><strong>Leitura registrada!</strong> Responda às perguntas para concluir a atividade.</div>';
    return `<div class="crumbs"><button data-topic="inicio">Início</button><span>/</span><button data-reading-home="1">Biblioteca</button><span>/</span><span>${esc(book.kind)}</span></div><div class="ex-reading-header"><span class="eyebrow">${esc(book.kind)} · ${esc(book.area)}</span><h1>${esc(book.title)}</h1><p class="lead">${esc(book.description)}</p><div class="ex-meta"><span class="pill">${book.minutes} min estimados</span><span class="pill">${book.paragraphs.length} trechos</span><span class="pill">${questions.length} perguntas para esta leitura</span></div></div><div class="ex-reading-layout"><article class="ex-reading-text"><h2>Leitura</h2>${book.paragraphs.map((p,i)=>`<section id="reading-paragraph-${i}" class="ex-paragraph ${review===i?'ex-highlight':''}"><span class="ex-paragraph-marker">Trecho ${i+1}</span><p>${esc(p)}</p>${review===i?'<div class="ex-revisit"><div>Releia este trecho: ele contém a informação necessária para responder à pergunta.'+(question&&item.attempts?.[question.id]>=3?'<p><strong>Após três tentativas:</strong> '+esc(question.options[question.correct])+'. '+esc(question.why)+'</p>':'')+'</div><button class="btn small-btn" data-reading-back="1">Voltar à pergunta ↓</button></div>':''}</section>`).join('')}<div class="ex-finish">${action}</div><div class="ex-references"><h3>Fontes para aprofundar</h3><ul>${book.sources.map(s=>`<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a></li>`).join('')}</ul></div></article><aside class="ex-reading-sidebar"><div class="rail-card"><h3>Progresso da compreensão</h3><p>${stats.done} de ${stats.total} perguntas resolvidas</p><div class="rail-meter"><span style="width:${stats.total?stats.done/stats.total*100:0}%"></span></div><p>${done?'Concluído':item.readDone?'Responda ao questionário':'Confirme a leitura após terminar'}</p></div><div class="rail-card"><h3>Como funciona</h3><p>Se errar, você será levado ao trecho da resposta. Releia e tente novamente. O sistema registra sua evolução, sem retirar XP.</p></div></aside></div>${item.readDone&&!done&&question?`<section class="ex-reading-quiz" id="reading-questions" tabindex="-1"><div class="ex-reading-quiz-head"><div><span class="eyebrow">Recordação ativa</span><h2>Perguntas de compreensão</h2></div><span class="pill">${stats.done+1} de ${stats.total}</span></div><p class="ex-question-text">${esc(question.q)}</p><div class="ex-reading-options">${question.options.map((o,i)=>`<button type="button" class="option" data-reading-answer="${i}" data-reading-id="${esc(question.id)}"><span class="option-letter">${'ABCD'[i]}</span><span>${esc(o)}</span></button>`).join('')}</div><p class="ex-quiz-hint">A resposta está no trecho ${question.paragraph+1}. Em caso de erro, voltaremos a ele.</p></section>`:''}<div class="ex-bottom-actions"><button class="btn" data-reading-home="1">← Voltar à biblioteca</button><button class="btn" data-topic="desempenho">📊 Minha evolução</button></div>`;
  }
  function renderReading(){
    const book=BOOKS.find(b=>b.id===activeBookId);$('view').innerHTML=book&&activeReadingPage==='reader'?readingView(book):readingCards();
    renderMath();
  }
  function finishReading(id){
    const book=BOOKS.find(b=>b.id===id);if(!book)return;const item=bookState(book);
    if(!item.readDone){item.readDone=true;item.quizStarted=true;saveState();}
    readingMessage='';renderApp();
    $('reading-questions')?.scrollIntoView({behavior:'smooth',block:'start'});
  }
  function answerReading(id,choice){
    const book=BOOKS.find(b=>b.id===activeBookId);if(!book)return;
    const item=bookState(book),question=nextQuestion(book,item);
    if(!item.readDone||!question||question.id!==id||!Number.isInteger(choice)||choice<0||choice>=question.options.length)return;
    item.attempts[id]=(item.attempts[id]||0)+1;
    const correct=choice===question.correct;
    recordDaily('readingQuestions',correct);
    if(correct){
      item.answers[id]=true;
      item.lastReviewParagraph=null;
      const newScore=score(book,item);
      if(newScore.done===newScore.total&&!item.completedAt){item.completedAt=Date.now();recordDaily('reading');}
      saveState();renderApp();
      showToast('Resposta correta!');
      if(!item.completedAt)$('reading-questions')?.scrollIntoView({behavior:'smooth',block:'start'});
    }else{
      item.lastReviewParagraph=question.paragraph;
      saveState();renderApp();
      showToast('Resposta incorreta: revise o trecho destacado.');
      $('reading-paragraph-'+question.paragraph)?.scrollIntoView({behavior:'smooth',block:'center'});
    }
  }
  function startRead(id){if(!BOOKS.some(b=>b.id===id))return;navigate('biblioteca');activeBookId=id;activeReadingPage='reader';renderApp();window.scrollTo({top:0,behavior:'smooth'});}

  function isoPast(days){const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-days);return dayKey(d);}
  function sumRow(r){return (r.quiz||0)+(r.practice||0)+(r.readingQuestions||0);}
  function accuracy(r){return Math.round(100*((r.quizRight||0)+(r.practiceRight||0)+(r.readingRight||0))/Math.max(1,sumRow(r)));}
  function renderEvolution(){
    const p=profile(),today=state.dailyHistory?.[dayKey()]||blankDay();
    const dates=Array.from({length:14},(_,i)=>isoPast(13-i));
    const entries=dates.map(date=>({date,row:state.dailyHistory?.[date]||blankDay()}));
    const max=Math.max(1,...entries.map(x=>sumRow(x.row)));
    const recent=entries.slice(-7),previous=entries.slice(0,7);
    const aggregate=(arr)=>arr.reduce((out,e)=>{for(const k of Object.keys(out))out[k]+=(e.row[k]||0);return out;},blankDay());
    const now=aggregate(recent),prior=aggregate(previous);const currentAcc=sumRow(now)?accuracy(now):null,prevAcc=sumRow(prior)?accuracy(prior):null;
    const diff=currentAcc!==null&&prevAcc!==null?currentAcc-prevAcc:null;
    const svgWidth=700,svgHeight=220,left=30,top=16,base=176,plotW=635;
    const barW=23;
    const bars=entries.map((entry,i)=>{const x=left+12+i*(plotW/14),h=(sumRow(entry.row)/max)*136,y=base-h;return `<g><rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW}" height="${Math.max(1,h).toFixed(1)}" rx="4" fill="${sumRow(entry.row)?'var(--accent)':'var(--border)'}"/><text x="${(x+barW/2).toFixed(1)}" y="${base+20}" text-anchor="middle" font-size="10" fill="var(--muted)">${entry.date.slice(8)}</text><title>${entry.date}: ${sumRow(entry.row)} respostas, ${entry.row.reading||0} leitura(s)</title></g>`}).join('');
    const latest=entries.map(x=>{const n=sumRow(x.row);return n?accuracy(x.row):null;});
    const points=latest.map((v,i)=>v===null?null:{x:left+23+i*(plotW/14),y:base-(v/100)*136});
    const lines=points.map((pt,i)=>pt&&i&&points[i-1]?`<line x1="${points[i-1].x}" y1="${points[i-1].y}" x2="${pt.x}" y2="${pt.y}" stroke="var(--cyan)" stroke-width="2.6"/>`:'' ).join('');
    const dots=points.map(pt=>pt?`<circle cx="${pt.x}" cy="${pt.y}" r="3.5" fill="var(--cyan)"/>`:'').join('');
    const recentActive=recent.filter(e=>sumRow(e.row)+e.row.reading>0).length;
    const status=diff===null?'Sem dados suficientes em ambos os períodos para comparar precisão.':`${diff>0?'+':''}${diff} pontos percentuais em relação aos 7 dias anteriores.`;
    $('view').innerHTML=`<div class="crumbs"><button data-topic="inicio">Início</button><span>/</span><span>Minha evolução</span></div><span class="eyebrow">Sua própria trajetória</span><h1>Minha Evolução</h1><p class="lead">Compare sua atividade com dias anteriores, acompanhe seus recordes e avance de título. O objetivo é aprender mais do que ontem, sem competir com outras pessoas.</p><div class="ex-profile"><div><span class="ex-kicker">Nível ${p.level} de 7</span><h2>${esc(p.title)}</h2><p>Os títulos refletem prática, constância e compreensão. A pontuação pedagógica não altera seu XP.</p></div><div class="ex-progress-group"><span>${p.points} pontos de desenvolvimento</span><div class="rail-meter"><span style="width:${Math.min(100,(p.points/( [12,35,75,135,220,340,340][p.level-1]))*100)}%"></span></div></div></div><div class="performance-kpis"><div class="performance-kpi"><span class="metric-label">Dias com atividade registrada</span><strong>${p.days}</strong><small>Histórico novo, sem dados inventados</small></div><div class="performance-kpi"><span class="metric-label">Leituras compreendidas</span><strong>${p.complete}/${BOOKS.length}</strong><small>Biblioteca do Conhecimento</small></div><div class="performance-kpi"><span class="metric-label">Respostas registradas hoje</span><strong>${sumRow(today)}</strong><small>Questões e compreensão</small></div><div class="performance-kpi"><span class="metric-label">Dias ativos nesta semana</span><strong>${recentActive}/7</strong><small>Intervalo de 7 dias</small></div></div><section class="performance-section"><h2>Atividade diária — últimos 14 dias</h2><p class="muted small">Barras: tentativas por dia · Linha: precisão dos dias com respostas. Dias sem respostas não têm precisão estimada.</p><div class="ex-chart"><svg viewBox="0 0 ${svgWidth} ${svgHeight}" role="img" aria-label="Gráfico de atividades diárias nos últimos 14 dias"><line x1="20" y1="${base}" x2="690" y2="${base}" stroke="var(--border)" stroke-width="2"/><text x="18" y="17" font-size="11" fill="var(--muted)">${max}</text><text x="660" y="17" font-size="11" fill="var(--muted)">100%</text><text x="675" y="${base}" font-size="11" fill="var(--muted)">0%</text>${bars}${lines}${dots}</svg></div><div class="ex-chart-legend"><span><i class="ex-swatch"></i> Tentativas</span><span><i class="ex-swatch ex-cyan"></i> Precisão</span></div></section><section class="performance-section"><h2>Comparação entre semanas</h2><div class="ex-weekly"><div><span class="ex-kicker">Últimos 7 dias</span><strong>${sumRow(now)} respostas</strong><span>${currentAcc===null?'Sem respostas':currentAcc+'% de precisão'}</span></div><div><span class="ex-kicker">7 dias anteriores</span><strong>${sumRow(prior)} respostas</strong><span>${prevAcc===null?'Sem respostas':prevAcc+'% de precisão'}</span></div></div><p class="performance-note">${status} A taxa considera apenas respostas registradas desde a introdução deste histórico; as estatísticas anteriores continuam preservadas no painel de desempenho.</p></section><section class="performance-section"><h2>Recordes pessoais registrados</h2><div class="ex-records"><div><span>Maior número de respostas em um dia</span><strong>${Math.max(0,...Object.values(state.dailyHistory||{}).map(sumRow))}</strong></div><div><span>Maior número de leituras em um dia</span><strong>${Math.max(0,...Object.values(state.dailyHistory||{}).map(x=>x.reading||0))}</strong></div><div><span>Questões respondidas desde este recurso</span><strong>${p.totals.quiz+p.totals.practice}</strong></div></div></section><div class="ex-bottom-actions"><button class="btn primary" data-topic="biblioteca">📖 Abrir biblioteca</button><button class="btn" data-topic="desempenho">📊 Desempenho detalhado e backup</button></div><p class="ex-footnote">Seu histórico é local neste navegador; use o backup JSON para conservar os dados. Nenhum dado anterior à ativação do histórico foi reconstruído artificialmente.</p>`;
    renderMath();
  }

  const styles=document.createElement('style');styles.id='ex-reading-evolution-styles';styles.textContent=`
    .ex-hero,.ex-reading-header{padding:clamp(20px,3vw,32px);background:var(--panel);border:1px solid var(--border);border-radius:18px;margin-bottom:18px}
    .ex-hero p,.ex-reading-header p{max-width:850px}.ex-meta{display:flex;flex-wrap:wrap;gap:9px;margin-top:13px;font-size:.76rem;color:var(--muted)}
    .ex-library{display:grid;gap:13px}.ex-book{display:flex;align-items:center;gap:18px;padding:20px;border:1px solid var(--border);border-radius:16px;background:var(--panel)}
    .ex-book-icon{font-size:1.6rem;display:grid;place-items:center;background:var(--accent-wash);border-radius:12px;width:58px;height:58px;flex:none}
    .ex-book-content{flex:1;min-width:0}.ex-book h2{font-size:1.08rem;margin:6px 0}.ex-book p{font-size:.83rem;color:var(--muted);margin:0}.ex-kicker{font-size:.71rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--accent)}
    .ex-reading-layout{display:grid;grid-template-columns:minmax(0,1fr) 235px;align-items:start;gap:15px}.ex-reading-text,.ex-reading-quiz{border:1px solid var(--border);background:var(--panel);border-radius:17px;padding:clamp(18px,3vw,30px)}
    .ex-reading-sidebar{position:sticky;top:90px;display:grid;gap:12px}.ex-paragraph{border-radius:12px;padding:13px 17px;margin:16px -2px;scroll-margin-top:100px;border:1px solid transparent;line-height:1.95;font-size:.96rem}
    .ex-paragraph p{margin:8px 0 0}.ex-paragraph-marker{font-size:.72rem;color:var(--subtle);font-weight:800;text-transform:uppercase;letter-spacing:.07em}.ex-highlight{border-color:var(--yellow);background:color-mix(in srgb,var(--yellow) 8%,var(--panel))}
    .ex-revisit{margin-top:12px;font-size:.83rem;color:var(--text);padding:12px;border-radius:9px;border:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
    .ex-finish{padding:18px 0;border-top:1px solid var(--border)}.ex-congrats{padding:14px;border-radius:10px;background:var(--accent-wash);font-size:.86rem}.ex-references{border-top:1px solid var(--border);padding-top:15px;font-size:.82rem}.ex-references ul{padding-left:22px}.ex-references li{margin:7px 0}
    .ex-reading-quiz{margin-top:20px;scroll-margin-top:100px;max-width:850px}.ex-reading-quiz-head{display:flex;align-items:center;justify-content:space-between;gap:12px}.ex-question-text{font-size:1rem;font-weight:750;margin:18px 0}.ex-reading-options{display:grid;gap:9px}.ex-quiz-hint,.ex-footnote{font-size:.76rem;color:var(--muted);margin:16px 0}.ex-bottom-actions{display:flex;gap:10px;flex-wrap:wrap;margin:20px 0}.ex-bottom-actions .btn{min-height:44px}
    .ex-profile{margin:20px 0;padding:23px;display:flex;align-items:center;justify-content:space-between;gap:20px;background:var(--panel);border:1px solid var(--border);border-radius:16px}.ex-profile p{font-size:.81rem;color:var(--muted);max-width:550px}.ex-progress-group{width:min(100%,250px);color:var(--muted);font-size:.75rem;flex:none}
    .ex-chart{width:100%;overflow-x:auto}.ex-chart svg{display:block;width:100%;min-width:480px;height:auto}.ex-chart-legend{display:flex;gap:20px;font-size:.75rem;color:var(--muted)}.ex-swatch{display:inline-block;width:10px;height:10px;border-radius:2px;background:var(--accent);margin-right:5px}.ex-swatch.ex-cyan{background:var(--cyan)}
    .ex-weekly,.ex-records{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:14px}.ex-weekly>div,.ex-records>div{padding:16px;border-radius:10px;background:var(--panel-2);display:grid;gap:5px}.ex-weekly strong,.ex-records strong{font-size:1.4rem}.ex-weekly span:not(.ex-kicker),.ex-records span{font-size:.77rem;color:var(--muted)}
    @media(max-width:1000px){.ex-reading-layout{grid-template-columns:minmax(0,1fr)}.ex-reading-sidebar{position:static;grid-row:1;grid-template-columns:repeat(2,minmax(0,1fr))}}
    @media(max-width:620px){.ex-book{flex-wrap:wrap;padding:16px}.ex-book .btn{width:100%}.ex-book-icon{width:44px;height:44px}.ex-reading-sidebar{grid-template-columns:1fr}.ex-reading-text,.ex-reading-quiz{padding:16px}.ex-profile{display:block}.ex-progress-group{margin-top:15px}.ex-weekly,.ex-records{grid-template-columns:1fr}.ex-paragraph{padding:10px}.ex-reading-quiz-head{align-items:start}}
  `;document.head.appendChild(styles);

  // Ligue a Biblioteca e o painel pessoal ao roteador já existente.
  const previousNav=renderNav;
  renderNav=function(){previousNav();const nav=$('mainNav');if(!nav)return;
    nav.insertAdjacentHTML('beforeend',`<div class="side-label">Biblioteca do Conhecimento</div><button class="nav-btn ${currentView==='biblioteca'?'active':''}" data-topic="biblioteca"><span class="nav-icon">📖</span><span>Leituras interativas</span><span class="nav-num">${BOOKS.filter(book=>book.collection!=='serial').length}</span></button><button class="nav-btn ${currentView==='evolucao'?'active':''}" data-topic="evolucao"><span class="nav-icon">📈</span><span>Minha evolução</span></button>`);
  };
  const previousApp=renderApp;
  renderApp=function(){if(currentView==='biblioteca'||currentView==='evolucao'){
      renderNav();renderStats();if(currentView==='biblioteca')renderReading();else renderEvolution();
      document.body.classList.remove('sidebar-open');$('menuToggle').setAttribute('aria-expanded','false');return;
    }previousApp();};
  const previousNavigate=navigate;
  navigate=function(id){if(id==='biblioteca'||id==='evolucao'){
      if(id==='biblioteca'){activeReadingPage='catalog';activeBookId=null;}
      currentView=id;searchTerm='';$('searchInput').value='';renderApp();window.scrollTo({top:0,behavior:'smooth'});$('view').focus({preventScroll:true});return;
    }previousNavigate(id);};
  const previousDashboard=renderDashboard;
  renderDashboard=function(){previousDashboard();const stat=$('view')?.querySelector('.stat-grid');if(stat&&!$('ex-library-promo'))stat.insertAdjacentHTML('afterend',`<div id="ex-library-promo" class="callout"><div class="callout-icon">📖</div><div style="flex:1"><strong>Biblioteca do Conhecimento</strong><p>Histórias de Matemática e Física, perguntas de compreensão e retorno ao trecho após um erro.</p><button class="btn small-btn" data-topic="biblioteca" style="margin-top:10px">Explorar leituras</button></div></div>`);};
  const previousQuiz=chooseAnswer;
  chooseAnswer=function(topicId,index,choice){const t=topicById(topicId),before=!!(state.answers?.[topicId]||[])[index],valid=t?.quiz?.[index]&&Number.isInteger(choice)&&choice>=0&&choice<4;
    previousQuiz(topicId,index,choice);if(valid&&!before){recordDaily('quiz',choice===t.quiz[index].correct);}};
  const previousPractice=elSubmitPractice;
  elSubmitPractice=function(choice){const active=elPracticeCurrent,t=active?topicById(active.topicId):null,q=t?.quiz?.[active?.index],valid=!!q&&!elPracticeSubmitted&&Number.isInteger(choice)&&choice>=0&&choice<4;
    previousPractice(choice);if(valid)recordDaily('practice',choice===q.correct);};
  const previousValidate=elValidateBackup;
  elValidateBackup=function(value){const x=previousValidate(value),raw=value.storage?.[STORAGE_KEY]||{};
    x.newState.reading=normalizeReading(raw.reading);x.newState.dailyHistory=normalizeDaily(raw.dailyHistory);
    return x;};
  // A importação JSON existente atribui o novo state; o novo formato é opcional.
  document.addEventListener('click',(event)=>{
    const open=event.target.closest('[data-reading-open]');if(open){startRead(open.dataset.readingOpen);return;}
    const home=event.target.closest('[data-reading-home]');if(home){activeBookId=null;activeReadingPage='catalog';navigate('biblioteca');return;}
    const finish=event.target.closest('[data-reading-finish]');if(finish){finishReading(finish.dataset.readingFinish);return;}
    const answer=event.target.closest('[data-reading-answer]');if(answer){answerReading(answer.dataset.readingId,Number(answer.dataset.readingAnswer));return;}
    const back=event.target.closest('[data-reading-back]');if(back){$('reading-questions')?.scrollIntoView({behavior:'smooth',block:'start'});return;}
  });
  // Acesso consciente: eventos antigos não recebem timestamps inventados.
  saveState();renderApp();
  window.__exataslabLearning={books:BOOKS,profile,normalizeReading,normalizeDaily,dayKey,startRead};
})();