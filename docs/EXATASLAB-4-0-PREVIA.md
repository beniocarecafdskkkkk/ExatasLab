# ExatasLab 4.0 — Prévia 1 (28/10/2026)

Esta é uma versão de desenvolvimento, não uma atualização da branch principal.

## Implementado
- Speedrun: 5, 10, 20 ou 50 contas, 3 dificuldades, cronômetro, média e recordes com 100% de acertos.
- Desafio Infinito: contas progressivamente mais difíceis, sequências e relatório.
- Quatro módulos curriculares novos: Geometria Analítica, Números Complexos, Vetores e Física Moderna (16 questões). Total de oito módulos complementares e 32 questões.
- Livro ficcional original curto completo, A Torre das Sete Portas: seis capítulos e 25 perguntas, integrado à biblioteca.
- Guia temático de O Homem que Calculava: quatro etapas originais, sem reproduzir o livro.
- Revisões espaçadas para o livro e para erros dos módulos complementares.
- Catálogo técnico unificado preservando os identificadores das 325 questões tradicionais.
- Normalização de novos dados na importação de backup e nova versão do cache da PWA.

## Validação
Testes de sintaxe JS, service worker e script inline aprovados. Testes de lógica com DOM simulado aprovados: Speedrun, Infinito, registros, normalização de backup, roteamento de leituras, seis capítulos com 25 questões, oito módulos com 32 questões e revisão. Não foi possível realizar teste visual Chromium no ambiente (ERR_BLOCKED_BY_ADMINISTRATOR). Importação end-to-end e atualização PWA no Brave ainda não foram testadas.

## Segurança
Para experimentar, salve o backup da versão 3.0 e execute os arquivos da prévia em pasta separada na porta 8767. Não limpe os dados do site nem substitua a versão existente sem validar primeiro.

## Falta fazer
Auditoria matemática das questões legadas, refatoração mais profunda da navegação, mais aulas e exercícios, revisão unificada de gráficos, KaTeX offline, testes visuais e teste real de importação.
