# ExatasLab — trilha-modelo pesquisada e auditada

Data: 28/10/2026

## Escopo efetivamente implementado

- Base preservada: SPA, HTML/CSS/JS em `index.html`, tema, 12 trilhas, 300 questões, `EL_BANK`, revisão, prática e backup em JSON.
- Álgebra e Funções atualizada: 8 seções de teoria, 8 fórmulas, 6 exemplos resolvidos e 25 questões autorais, cada uma com 4 alternativas, habilidade associada e resolução passo a passo.
- 25 questões com estruturas distintas: comparação de tarifas, reta determinada por pontos, inversa racional, função por partes, equilíbrio de modelos, parâmetros de raízes, multiplicidade, domínio, inequações racionais, descontinuidades, otimização, imagem em domínio restrito e composição.
- Bibliografia consultável dentro da aula, com indicação de que as questões são autorais, não transcrições de vestibular.
- Erros e respostas legados de Álgebra são arquivados no navegador antes de reiniciar somente os dados de respostas dessa trilha, para impedir associação com enunciados novos. XP acumulado e registros de outras 11 trilhas não são apagados.
- Backups novos incluem marcador `questionBankRevision`. Ao importar um backup anterior, respostas e erros de Álgebra incompatíveis são ignorados; dados das outras 11 trilhas são preservados.

## Fontes e metodologia de pesquisa

1. OpenStax, *College Algebra 2e*, 3.1 Functions and Function Notation: https://openstax.org/books/college-algebra-2e/pages/3-1-functions-and-function-notation
2. OpenStax, *College Algebra 2e*, 5.1 Quadratic Functions: https://openstax.org/books/college-algebra-2e/pages/5-1-quadratic-functions
3. Fuvest, acervo histórico de provas e gabaritos: https://www.fuvest.br/acervo-vestibular/
4. Vunesp, vestibular Unesp 2026, provas e gabaritos: https://www.vunesp.com.br/VNSP2504/
5. Inep, provas e gabaritos do ENEM: https://www.gov.br/inep/pt-br/areas-de-atuacao/avaliacao-e-exames-educacionais/enem/provas-e-gabaritos

Os livros abertos fundamentaram o conteúdo matemático. Os acervos oficiais foram localizados e vinculados para futura calibração frente a provas reais; não houve validação item a item contra os cadernos dessas instituições nesta etapa. Não foram copiadas questões das instituições. As 25 questões foram elaboradas para o ExatasLab.

## Validações executadas

- JavaScript: compilação de scripts em Node.js, sem erros de sintaxe.
- Estrutura do banco executado no Chromium: 12 trilhas, 25 itens por trilha, 300 IDs únicos, quatro alternativas distintas e índice de resposta válido.
- Strings de todos os 300 itens: sem caracteres de controle e com `$` balanceados nos enunciados, alternativas e explicações.
- Matemática: testes independentes com SymPy para relações de função afim, inversa racional, discriminante paramétrico, fatoração, completar quadrados, inequação racional, equação racional e problemas de otimização e composição. Os demais enunciados novos também foram conferidos por raciocínio algébrico durante a criação; isso não é certificação formal de ausência absoluta de erro.
- Navegação Chromium: nova trilha abre; referências presentes; resposta errada é registrada; remediação reaparece; prática adaptativa carrega; sem erro JavaScript no fluxo.
- Backup: importação da revisão nova conserva respostas/erros da trilha; backup antigo não os associa aos novos enunciados.
- Tela móvel: largura de 390 px sem rolagem horizontal.
- Callback matemático: fila liberada e nova chamada de renderização após trocar de trilha e entrar em prática.

## Limites e próximos passos

- As outras 275 questões mantiveram seus geradores anteriores; sua auditoria matemática individual e aprofundamento pedagógico permanecem como etapas futuras.
- O Chromium usado nos testes não carregou a CDN real do KaTeX; foi validada a integração de callbacks com um renderizador substituto, não a aparência final de todas as fórmulas com a biblioteca real. No Brave com internet, conferir visualmente uma equação de casos, frações, inequações e soluções comentadas.
- O aplicativo não é ainda PWA instalável nem totalmente offline. O JavaScript e os estilos principais estão embutidos, mas o KaTeX e fontes externas precisam de internet.
- Para preservar o progresso antes de trocar a versão, exporte um backup em **Desempenho e backup** e mantenha o JSON guardado.