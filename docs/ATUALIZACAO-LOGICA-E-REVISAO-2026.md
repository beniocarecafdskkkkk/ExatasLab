# ExatasLab — atualização de Lógica Matemática e revisão adaptativa

Data: 28/10/2026

## Alterações publicadas

- Inclusão da trilha **Lógica Matemática** (ícone 🧩, área Matemática): 8 blocos de teoria, fórmulas, 4 exemplos resolvidos e 25 questões autorais com soluções comentadas e habilidades associadas.
- Total: **13 trilhas e 325 questões**. As 300 questões das 12 trilhas anteriores foram mantidas sem alterações de ID, enunciado, alternativas, gabarito ou resolução.
- Correção do botão **Resolver outra questão desta trilha**: identifica a questão que originou o erro e impede seu sorteio imediatamente quando existem outras opções. Prioriza a mesma habilidade/família e evita repetir o texto da resposta correta quando há alternativa compatível. Um banco de erros de apenas um item continua podendo revisá-lo.
- Mantidas a fila de renderização matemática e o callback `window.__katexReady`, tema, painel de desempenho, banco de erros, prática e revisão espaçada.
- Backup novo registra `questionBankRevision: "logic-2026-v1"`; importação aceita também backups `functions-2026-v2`, preservando dados válidos das trilhas anteriores.

## Verificações executadas

1. Verificação sintática dos blocos de JavaScript com Node.js.
2. Extração e avaliação do banco: **13 trilhas, 325 IDs únicos, 25 questões por trilha, quatro alternativas distintas, índices de gabarito válidos, enunciado e resolução presentes**.
3. Inspeção de caracteres de controle e balanceamento dos delimitadores `$` em questões, respostas e explicações; nenhum caso encontrado no banco avaliado.
4. Comparação estrutural entre as 300 questões da versão anterior e as da nova versão: nenhuma alteração nos objetos de questões anteriores.
5. Testes isolados de seleção aleatória (100 ciclos), exclusão da questão original, preferência por resultado distinto quando possível e funcionamento quando há somente um erro registrado.
6. Testes isolados de validação de backup das versões anterior e atual, incluindo rejeição de arquivo incompleto.
7. Verificação após publicação de que o `index.html` atualizado está acessível no GitHub.

## Limitações e próximos testes

- A execução visual com Chromium/Playwright neste ambiente foi bloqueada por política de navegação. Portanto, **a interface em funcionamento não foi retestada ponta a ponta nesta atualização**.
- O KaTeX externo (CDN) não pôde ser validado visualmente nesta sessão; o mecanismo existente foi preservado, mas a renderização de cada fórmula no Brave precisa ser conferida.
- As novas questões foram redigidas e revisadas por raciocínio matemático, mas **ainda não passaram por uma revisão matemática independente de todas as soluções**.
- O sorteio continua usando um banco fixo de 325 questões: a correção escolhe outra questão em vez de gerar automaticamente novos enunciados parametrizados.
- Testar exportação/importação com arquivo JSON real em perfis distintos do Brave antes de depender desse mecanismo para transferir progresso.

Questões autorais, não transcritas de provas da OBMEP. Referências de preparação: https://www.obmep.org.br/provas.htm e https://www.obmep.org.br/banco.htm.
