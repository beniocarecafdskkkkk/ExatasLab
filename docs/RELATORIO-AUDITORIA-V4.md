# ExatasLab — Auditoria e correções de estabilidade (v4)

**Data:** 28 de outubro de 2026  
**Escopo:** revisão e estabilização da versão existente; **não** inclui a futura Biblioteca do Conhecimento nem o ranking pessoal.

## Inventário confirmado

- SPA em um único `index.html` com HTML, CSS e JavaScript; fórmulas por KaTeX externo (CDN com fallback).
- 13 trilhas — 7 de Matemática e 6 de Física — e **325 questões** (25 por trilha).
- 325 identificadores de questão únicos, nenhuma duplicidade de enunciado dentro das trilhas na versão corrigida, quatro opções distintas por item e índice de gabarito válido.
- Teoria, fórmulas e exemplos, prática aleatória, banco de erros (`exataslab_erros`), reforço, revisão espaçada, progresso em `localStorage`, painel por disciplina e backup JSON.

## Correções aplicadas

1. **Revisão após erro:** o painel agora coloca em destaque a questão recém-errada, mesmo quando há mais de três erros antigos na trilha. A seleção de reforço já evita a repetição imediata do ID e prefere gabarito diferente quando possível.
2. **Persistência defensiva:** dados locais inválidos são normalizados (trilhas concluídas, respostas, XP, itens vistos, estatísticas e práticas por trilha). Um JSON local incompleto ou adulterado deixa de interromper a renderização do painel. Dados válidos são mantidos.
3. **Banco de erros:** registros carregados e importados são normalizados, IDs inexistentes e duplicados são ignorados, campos e datas incoerentes são tratados de modo seguro.
4. **Questões duplicadas:** `ondulatoria-Q16` e `ondulatoria-Q19` tinham enunciado e resposta idênticos. A `Q19` foi corrigida para velocidade de fonte **51 m/s** (antes 34 m/s), com fator Doppler aproximado **1,176**. O ID da questão continua igual, e nenhum outro enunciado precisou ser alterado.
5. **Migração e backup da Q19:** caso exista uma resposta da Q19 antiga no armazenamento local, ela e os erros relacionados são arquivados sob a chave `exataslab-doppler-historico-anterior-v4`; a nova versão deixa a questão disponível para uma nova resposta. O XP e os demais acertos permanecem. Ao importar backups `logic-2026-v1` e `functions-2026-v2`, apenas o histórico incompatível da Q19 é desconsiderado. Backups novos usam `questionBankRevision: "audit-2026-v4"`.
6. **KaTeX:** a fila matemática descarta referências a elementos DOM antigos e desconectados quando o carregamento remoto falha; o callback dinâmico existente foi preservado.
7. **Armazenamento desabilitado:** aviso visível caso o navegador impeça `localStorage`, reduzindo o risco de acreditar que dados da sessão foram salvos.

## Testes feitos

- `node --check` no JavaScript principal: passou.
- Validação estrutural do banco: 13 trilhas, 325 IDs únicos, 4 alternativas distintas, nenhum enunciado duplicado na mesma trilha, delimitadores `$` balanceados: passou.
- Navegação e exercícios no Chromium com injeção de conteúdo: abrir Lógica Matemática, responder quatro questões incorretamente, exibir o erro mais recente, escolher outro item e contabilizar a prática: passou.
- Armazenamento local simulado e restauração entre novas páginas: passou.
- Inicialização com dados locais danificados: passou, sem exceções de JavaScript.
- Backups da revisão anterior e atual, incluindo teste real de seleção de arquivo no controle de importação: passou.
- Migração da Q19, preservação do XP, arquivamento da resposta original e reinício isolado desse exercício: passou.
- Fila e callback da renderização matemática testados com simulador de KaTeX: passou quanto à lógica de chamada.
- Layout no Chromium com viewport de 390 px: sem transbordamento horizontal global.

## Limitações e aprofundamentos recomendados

1. **Histórico diário não existe ainda:** o painel de desempenho usa agregados atuais; não há série temporal confiável para comparar dias anteriores. A futura aba **Minha Evolução** precisará coletar eventos diários (com horário e tipo), além de métricas e política de retenção.
2. **Biblioteca de leitura ainda não implementada:** deve ter IDs estáveis para textos, parágrafos e perguntas, armazenamento versionado e associação explícita entre perguntas e trechos para retorno após erro.
3. **Sem conta online nem sincronização:** "perfil" atual significa dados locais do navegador, sujeitos a limpeza de cache ou troca de dispositivo. Backup JSON permanece essencial.
4. **PWA/offline incompletos:** instalar e operar integralmente offline dependerá de origem confiável, manifesto, service worker e distribuição local dos recursos do KaTeX/fonts. O HTML atual usa CDN.
5. **Auditoria matemática individual pendente:** os testes estruturais e os fluxos não demonstram formalmente a correção de todas as 325 resoluções. Revisão humana especializada e testes matemáticos automatizados por família são recomendados.
6. **Arquitetura monolítica:** as substituições sucessivas de funções (`renderApp`, `navigate`, `handleAction`) funcionam, mas aumentam risco de regressões. Antes de módulos novos maiores, vale consolidar um roteador de telas, módulo de estado e modelo comum de eventos, preservando a entrega em arquivo HTML único.
7. **KaTeX real não verificado visualmente nesta execução:** a navegação direta do navegador de teste foi restringida, e o teste com simulador comprova apenas o agendamento de renderização. Conferir fórmulas reais no Brave com acesso à CDN.

**Resultado:** versão auditada mantém 13 trilhas e 325 questões e foi preparada para a próxima fase, com ressalvas documentadas.