# ExatasLab 4.0.2 experimental — relatório de vistoria

## A. Resumo
Base remota consultada: 3c922d40e4905c1ddda37ce4c2876716c24c0e38, desenvolvimento/exataslab-4-0. Implementação local: abas Teoria/Questões nas 13 trilhas e nas aulas complementares; uma questão visível por vez com seletor/anterior/próxima; botão Praticar agora abre questões diretamente. Preferência de aba e posição é mantida em memória ao navegar, sem alterar o esquema do progresso.

Calculadora básica integrada: quatro operações, decimais com ponto/vírgula, parênteses, limpar, apagar, Enter, Escape e notação científica de entrada (ex.: 1e3). Parser dedicado sem eval/new Function. Raiz, potência e porcentagem não foram adicionadas nesta versão. O cálculo não acessa correção, alternativas ou XP.

## B. Correções
Respostas das trilhas atualizam somente o conteúdo da questão, os contadores e o feedback. Foi removida a ida automática ao painel de remediação; o erro continua no banco existente. Mensagem: “Questão adicionada ao Banco de Erros. Você poderá revisá-la depois.” A revisão complementar continua usando suas próprias respostas persistidas. Rolagem de atividades de compreensão não foi modificada.

A correção 3c922d40 já classifica capítulos da Torre como collection:serial e o catálogo curto filtra séries. Foi preservada, assim como seus IDs e contadores por categoria. Não houve exclusão de conteúdos. A conclusão de leituras não foi exercitada nesta sessão.

O receptor já verifica HEAD/manifesto/checksums na base recebida. Apenas ampliamos o reconhecimento para a versão 4.0.2, mantendo compatibilidade com 4.0.1. O iniciador da base já escolhe porta livre; foi preservado.

## C. Arquivos e commits
- estudo-4.js: novo módulo de interface e parser.
- index.html: atualização pontual da resposta e carregamento do módulo.
- curriculo-complementar.js: atualização pontual de resposta, sem reconstruir a aula.
- sw.js e scripts/build-public-site.mjs: empacotamento/cache do módulo.
- .github/workflows/android-beta.yml: inclui módulo nos assets de futura build.
- .github/workflows/demo-review.yml: versão 4.0.2 e execução dos novos testes.
- scripts/receber-demo-linux.sh: reconhecimento da versão.
- tests/study.test.mjs: 21 testes novos.

O SHA local testado está em VERSION.json do pacote. O repositório local foi inicializado a partir de um snapshot da origem, não de clone com histórico completo. O commit local não está no GitHub e não deve ser usado em force-push. O pacote inclui ALTERACOES.patch para revisão/aplicação futura sobre 3c922d40 e um ZIP do código-fonte correspondente ao commit local.

## D. Testes
APROVADOS: 25 testes Node (4 existentes de contrato/backup e 21 novos de cálculo/regras de resposta); 3 testes Python do servidor; build oficial; sintaxe de JavaScript externo/inline. Calculadora: precedência, parênteses, sinais, vírgula decimal, notação científica, divisão por zero e rejeição de expressões inválidas. Respostas: erro não reduz XP; repetição não duplica registro no mock; acerto após reset não repontua o mesmo ID. Testes da lógica usam VM e dados fictícios, não são testes E2E.

NÃO EXECUTADOS/BLOQUEADOS: navegador real local (Playwright presente, mas executável Chromium ausente), cliques nas abas, abertura/fechamento/apagar da calculadora pela UI, foco, teclado completo, rolagem visual, mobile, contraste, leitura/conclusão, backup completo com módulos em navegador, persistência após reload e Android real. Não foi instalado software no computador do proprietário. Não há garantia funcional completa sem essas verificações.

REPROVADOS: nenhum teste final executado. Uma tentativa de inicializar o navegador foi bloqueada pela ausência do binário; não foi considerada teste aprovado.

## E. Dados
Nenhuma chave, ID, questão, resposta, explicação ou esquema de backup foi migrado/apagado. Reutilizamos a correção, deduplicação e persistência existentes. Testes de backup existentes passaram, mas não cobrem todos os módulos nem quota esgotada. Exportar backup antes da vistoria e preferir perfil de teste. Estado da calculadora e preferência de abas são transitórios, sem escrever no progresso. calculatorAllowed:false em uma questão desabilita calculadora; padrão habilitado. A classificação pedagógica individual não foi modificada.

## F. Executar
Extraia o ZIP completo. Na pasta com INICIAR-DEMO-LINUX.sh, execute:

```bash
bash INICIAR-DEMO-LINUX.sh
```

O iniciador informa o endereço real, começando em http://127.0.0.1:8765/app/ e escolhendo outra porta se ocupada. Mantenha o terminal aberto. Porta diferente corresponde a outra origem de armazenamento: progresso anterior pode não aparecer. Ctrl+C encerra. Não é necessário instalar o receptor para usar a demo.

## G. Android
Nenhuma nova build Android foi acionada e nenhum APK novo foi produzido. O APK legado que acompanha a landing page NÃO contém as abas/calculadora 4.0.2. O YAML está preparado para incluir o módulo quando houver envio seguro e build autorizada. Instalação, assinatura, upgrade e backup nativo exigem teste em dispositivo.

## H. Pendências e limites
- Interface experimental ainda precisa de execução em navegador real; vistoria não equivale a aprovação de publicação.
- Todas as questões permanecem no DOM, mas só uma é mostrada; não foi implementada renderização virtual.
- As abas cobrem trilhas TOPICS e aulas complementares. Prática aleatória, gráficos e leituras mantêm suas interfaces existentes.
- Alternar a aba pode ajustar a rolagem por mudança na altura da página; não foi validado visualmente.
- Revisão de leitura e contadores globais continuam contabilizando capítulos quando apropriado.
- KaTeX continua dependente de CDN.
- Futuras mudanças de currículo, armazenamento e assinatura Android não foram feitas.

## I. Publicação e bloqueio de envio
Nenhum deploy, merge, push ou mudança no Cloudflare foi executado. main e publicacao/exataslab permaneceram sem alterações por esta tarefa. Não foi possível confirmar Disable builds nem a branch conectada ao Worker. Como push em desenvolvimento pode atingir a versão pública por uma integração externa, não foi enviado ao GitHub. Isso segue a restrição do proprietário de não executar ações que possam atingir produção. O trabalho está em commit local na branch desenvolvimento/exataslab-4-0.

Workflows não foram acionados por este trabalho; seus resultados anteriores não validam este commit local. Não há atualização Android publicada. O estado interno atual do Cloudflare é NÃO VERIFICADO.

## J. Conclusão e roteiro de vistoria
Demo preparada para avaliação experimental, com bloqueio de validação visual e de envio remoto. Não considerar release aprovada.

1. Abrir Álgebra em Teoria e usar Praticar agora; ver somente a questão escolhida.
2. Alternar abas e conferir conservação das respostas.
3. Responder errado: conferir feedback, posição e Banco de Erros.
4. Acertar e refazer: conferir ausência de XP duplicado.
5. Abrir calculadora: 2+3*4=14, (2+3)*4=20, 1/0 deve mostrar erro; testar apagar/limpar/Enter/Escape.
6. Navegar entre questões e em aula complementar.
7. Conferir biblioteca curta sem capítulos da Torre e abrir a jornada.
8. Em perfil fictício, exportar, recarregar, importar e comparar progresso/leituras/XP.
9. Repetir em tela estreita e por teclado. Informar qualquer regressão antes de publicação.
