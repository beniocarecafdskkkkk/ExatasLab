# Demo Experimental 4.0.3 — Ampliação Pedagógica de Funções

## A. Diagnóstico inicial
Referência: documento da professora “Alguns tópicos de funções do ensino médio”. Foram lidos o texto e as recomendações do prompt anexado. O código já continha funções, quadráticas, questões avançadas, laboratório gráfico e a menção a módulo no glossário, mas faltava uma exposição conjunta e detalhada dos quatro tópicos solicitados.

Base efetiva: commit LOCAL b1d59ab5d7d4aff9dd73b4fcf06916a00f224304, demo 4.0.2. O HEAD remoto consultado continuava 3c922d40e4905c1ddda37ce4c2876716c24c0e38; as funcionalidades locais não foram substituídas pela versão remota. O histórico local deriva de um snapshot, não de um clone completo. Não fazer force-push deste repositório.

## B. Conteúdo implementado
1. Paridade: domínio simétrico, substituição por −x, condições de par/ímpar, simetria em y/origem, exemplos x²/x³/x+1 e constantes zero/não zero. Inclui restrição de domínio e distinção da paridade dos inteiros.
2. Transformações: deslocamentos verticais/horizontais, reflexões nos dois eixos, parâmetros negativos, ordem e regra explícita de combinação g(x)=s f(r(x−h))+k. Exemplo com vértice e mapeamento de pontos.
3. Módulo: distância, definição por partes, |x|=√(x²), gráfico em V, |ax+b| com ambos os sinais de a, caso degenerado a=0, zeros, monotonicidade, vértice, equações e deslocamento vertical. Distingue valor absoluto de resto da divisão.
4. Sinal quadrático: quadro dos seis casos de a/Δ, concavidade, raízes, desigualdades estritas/não estritas, intervalos e exemplo resolvido x²−5x+6≤0. Explicação complementa o estudo existente, sem nova trilha duplicada.

## C. Integração pedagógica
As quatro seções foram acrescentadas à Teoria da trilha Álgebra e Funções. Há 20 questões novas na aba Questões, após as 25 anteriores, com IDs funcoes-403-01 a funcoes-403-20, classificação por habilidade/dificuldade e resolução comentada. Total: 45 questões em Funções, 345 nas trilhas principais, além dos bancos complementares. Não é uma contagem de todos os bancos da plataforma.

As novas questões entram no mecanismo existente de correção, XP, Banco de Erros, prática e backup. A inserção ocorre antes do carregamento do Banco de Erros e da criação do conjunto de IDs válidos, para que erros/XP novos não sejam descartados na validação. Foram preservados ordem, IDs e conteúdo das questões anteriores. Os contadores principais da prática passaram a calcular o tamanho do banco. O glossário existente ganhou doze definições, sem criar outro catálogo.

## D. Gráficos
Nove gráficos SVG estáticos responsivos: comparação x²/x³; x² e −(x−2)²+1; dois módulos; seis casos quadráticos. Cada figura tem legenda textual, escala, eixos e descrição acessível. Curvas comparadas usam cor e padrão de traço distintos. São ilustrações de janelas limitadas, não gráficos completos de ℝ. As fórmulas e a análise dos sinais explicam o comportamento fora da janela.

Não foram adicionados sliders nem um novo motor de gráficos. Interatividade futura pode reutilizar a infraestrutura após teste real de navegação/renderização. Não foram usadas imagens geradas para representar dados matemáticos.

## E. Correções técnicas
A suspeita de não registrar erros complementares foi investigada: integracao-4.js deriva as questões de revisão de state.extraAnswers, não exige outra lista de erros. O teste executa a lógica real isWrong/whenDue/due e confirma que uma resposta errada aparece uma vez e uma correta não aparece. Portanto não foi confirmado um bug de ausência de registro nesse mecanismo.

O problema confirmado era a mensagem ambígua: dizia Banco de Erros, embora o destino fosse Revisão complementar. Foi alterada para “Questão registrada na Revisão complementar. Você poderá revisá-la depois.” Não foi criado segundo registro nem duplicada tentativa. O teste é de lógica isolada, não prova todos os cliques da UI.

Abas, calculadora, navegação por questão e atualização pontual das respostas da 4.0.2 foram preservadas. A rolagem intencional das leituras permanece intacta.

## F. Testes
APROVADOS: 52 testes Node e 3 Python; build oficial e checksum do APK legado; sintaxe dos JS externos e de todos os blocos inline; conferência de integridade do ZIP e correspondência dos recursos do app com o commit local.

Cobertura: 20 gabaritos comparados com expectativas revisadas; substituições numéricas de paridade, constantes, módulo e transformações; seis casos quadráticos e inclusão/exclusão de raízes; unicidade dos novos IDs e preservação do prefixo em fixture; teste da revisão complementar; calculadora e regras de XP herdados; exportação/validação de backup com questão antiga e nova; rejeição de backup inválido e compatibilidade anterior; servidor local e porta ocupada conforme suíte Python existente.

Limites: testes de gabarito não são prova formal nem substituem revisão docente. O backup usa VM com dados fictícios; não é fluxo completo de seletor de arquivos em navegador. Uma falha de sintaxe no novo arquivo de testes foi corrigida; a suíte final passou integralmente.

BLOQUEADOS/NÃO EXECUTADOS: navegador local sem binário Chromium disponível na etapa anterior; nenhum navegador foi instalado nesta tarefa. Não foram executados teste visual de SVG/KaTeX, responsividade real, leitor de tela, alternância de abas por clique, recarga de página com progresso, exportação/importação pela UI, teste Android, performance em celular ou comparação visual com a professora. Esses itens ficam para vistoria; não são aprovados por inferência.

## G. Integridade de dados
Nenhuma limpeza, migração destrutiva ou reinicialização foi introduzida. Questões novas são acrescentadas no fim da lista, mantendo os índices antigos usados em respostas. IDs novos entram no conjunto válido antes da normalização de XP/backup. O esquema de backup permanece compatível na direção dados antigos → nova versão. Importar backup 4.0.3 em uma versão antiga pode descartar as questões novas: não prometer compatibilidade reversa.

O código de persistência/XP foi reutilizado. Não há acesso a dados reais de estudantes nesta sessão. Exportar backup antes da vistoria e usar perfil fictício. localhost, 127.0.0.1 e portas diferentes têm armazenamento separado.

## H. Código e versão
Arquivos: index.html (teoria, gráficos, 20 questões e contadores), pedagogia-graficos.js (glossário), curriculo-complementar.js (mensagem), sw.js (versão de cache), workflow de demo e receptor (versão 4.0.3), tests/functions-403.test.mjs, tests/demo-contracts.test.mjs e este relatório.

Commit exato em VERSION.json. O ZIP contém site, iniciador Linux/Python, relatório, manifesto, SHA256SUMS.txt, código-fonte do commit e ALTERACOES.patch incremental sobre b1d59ab. Não aplicar o patch diretamente ao HEAD remoto 3c922d40, que não contém a 4.0.2 local. Para reconstrução segura, usar o código-fonte completo e revisar as diferenças em checkout isolado.

Como executar: extraia o ZIP completo, abra o terminal na pasta com INICIAR-DEMO-LINUX.sh e execute `bash INICIAR-DEMO-LINUX.sh`. Use o endereço informado; mantenha o terminal aberto. Ctrl+C encerra. O iniciador usa somente 127.0.0.1 e procura porta livre.

## I. Android
Não foi gerado APK 4.0.3. O APK que permanece no pacote é legado e não contém as melhorias 4.0.2/4.0.3. Não o confundir com esta demo web. Compatibilidade de HTML/JS/SVG com WebView é expectativa técnica, não resultado de teste em aparelho. Assinatura, atualização, seletores de backup e renderização precisam de validação Android.

## J. Publicação
Ações executadas: consultas GitHub, leitura dos anexos, alterações locais, testes, build de arquivos estáticos, commit local na branch desenvolvimento/exataslab-4-0 e empacotamento. Nenhum push, deploy, merge, mudança de credencial, configuração de produção ou reativação de build. main e publicacao/exataslab não foram modificadas por esta tarefa.

Cloudflare interno: NÃO VERIFICADO. Por esse motivo não houve envio remoto que pudesse acionar implantação. Nenhum workflow GitHub foi acionado por este commit local; não há resultado de CI remoto referente a esta versão.

## K. Pendências para vistoria
Abrir a trilha Funções; conferir as quatro seções e fórmulas; verificar o quadro de sinais e os nove gráficos nos dois temas; responder as questões 26–45; conferir erro, revisão e XP; alternar abas; recarregar e comparar progresso; exportar/importar em perfil fictício; abrir aula complementar e confirmar Revisão complementar; testar calculadora e tela estreita. Solicitar revisão matemática da professora antes de considerar o conteúdo aprovado.

Status: demo experimental preparada para vistoria, com limites de validação visual e Android. Não é release aprovada para publicação.
