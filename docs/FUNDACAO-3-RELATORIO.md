# ExatasLab — Fundação 3.0 (28/10/2026)

## Implementado
- 13 introduções progressivas para as trilhas existentes; teoria longa em seções expansíveis e glossário contextual.
- Referências de livros abertos OpenStax por assunto; exemplos e explicações próprios.
- 12 questões gráficas SVG de correspondência e múltipla escolha, 3 por página, sem bibliotecas pesadas.
- Um gráfico complementar de questão de Álgebra revelado apenas após a resposta.
- Quatro módulos complementares: Estatística, Matemática Financeira, Hidrostática e Gravitação, 16 questões ao todo.
- IDs e gabaritos das 325 questões originais preservados; novos registros versionados em `state.graphAnswers` e `state.extraAnswers`.
- Integração dos registros ao backup JSON e ao histórico diário de Minha Evolução.
- Cache da PWA atualizado para carregar os módulos novos.

## Testado
- `node --check` para os novos JS e service worker.
- Navegação pelas 13 trilhas, 13 introduções e contagem de 325 IDs únicos.
- 12 gabaritos gráficos e 16 gabaritos complementares em Chromium.
- Gráfico opcional liberado apenas após responder à questão original.
- Exportação JSON contém novos campos; validação de backups atuais, antigos e entradas inválidas.
- Responsividade sem overflow em 375/768 px em percurso automatizado.
- Integridade e arquivos do pacote ZIP.

## Pendências explicitamente conhecidas
- KaTeX depende de CDN: fórmulas em uso totalmente offline ainda requerem empacotar as dependências.
- O teste do upgrade da PWA instalada no Brave real não foi executado.
- Não houve revisão individual das 325 questões preexistentes nem cobertura integral do currículo.
- Ainda não existe integração dos erros dos novos módulos ao banco de revisão espaçada legado.
- O fluxo completo de importação pela seleção de arquivo deve ser confirmado em Brave; a função de validação foi testada.
- O aplicativo legado permanece majoritariamente no `index.html`; os módulos novos já estão separados.

## Atualização local
Antes de substituir arquivos, exporte seu progresso na versão antiga e copie a pasta. Copie todos os arquivos novos para a mesma origem `http://localhost:8765`, mantenha a mesma porta e perfil do Brave, recarregue com `Ctrl+Shift+R` e não limpe os dados do site.
