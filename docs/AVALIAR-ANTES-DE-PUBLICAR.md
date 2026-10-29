# ExatasLab — avaliar antes de publicar

## O que mudou no processo

- **DESENVOLVIMENTO:** `desenvolvimento/exataslab-4-0`. Recebe alterações e gera automaticamente um pacote demo pelo GitHub Actions.
- **APROVADO:** `publicacao/exataslab`. É a única branch que deve publicar no Cloudflare. Não edite diretamente essa branch.
- **ESTÁVEL LEGADA:** `main`. Permanece intacta.

## Receber e testar a demo no computador (Pop!_OS)

1. Acesse [Actions / ExatasLab - DEMO para avaliar no computador](https://github.com/beniocarecafdskkkkk/ExatasLab/actions/workflows/demo-review.yml) (entre na conta GitHub).
2. Abra a execução mais recente com status verde.
3. Em Artifacts, baixe `ExatasLab-DEMO-para-aprovar`. É um ZIP, NÃO um APK.
4. Extraia **todos** os arquivos do ZIP em uma pasta.
5. Abra um terminal na pasta extraída e execute `bash INICIAR-DEMO-LINUX.sh`.
6. Abra `http://127.0.0.1:8765/` se o navegador não abrir sozinho.
7. Leia `RELATORIO-DA-VERSAO.txt` e visite o app em `http://127.0.0.1:8765/app/`.
8. Pressione Ctrl+C no terminal para encerrar.

A demo roda localmente; a primeira carga de KaTeX e fontes pode precisar de internet. As questões/XP locais da demo não são automaticamente migrados para o site público.

## Critérios para aceitar (marque mentalmente ou no PR)

- [ ] Conteúdo e gabaritos conferidos.
- [ ] Navegação mobile e desktop conferidas.
- [ ] XP, respostas e progresso existentes preservados ou migração explicada.
- [ ] Exportar e importar backups funcionam.
- [ ] A página de apresentação e os botões funcionam.
- [ ] Nenhum dado pessoal, segredo ou token foi adicionado.
- [ ] Se houver APK novo, assinatura/atualização foram testadas em Android real.
- [ ] Não há mudanças indesejadas nas regras pedagógicas e de privacidade.
- [ ] A versão pode ser divulgada para todos.

## Aprovação ou recusa

**Se aprovar:** crie uma PR (Pull Request) com **base** `publicacao/exataslab` e **compare** `desenvolvimento/exataslab-4-0`:

https://github.com/beniocarecafdskkkkk/ExatasLab/compare/publicacao/exataslab...desenvolvimento/exataslab-4-0?expand=1

Confira os arquivos e clique **Create pull request**. Depois da conferência, clique **Merge pull request**. O Cloudflare atualizará o Worker SOMENTE se Production branch estiver `publicacao/exataslab`.

**Se reprovar:** não clique Merge. Corrija o que não gostou na branch de desenvolvimento; o GitHub gera nova demo.

## Configuração obrigatória no Cloudflare

No Worker `shy-wood-d0a3` acesse **Settings > Builds > Branch control** e defina **Production branch = publicacao/exataslab**. Faça isso no formulário inicial de conexão se ainda não conectou; caso já esteja conectado, altere Branch control.

**Build command:** `node scripts/build-public-site.mjs`

**Deploy command:** `npx wrangler deploy`

**Preview command:** `npx wrangler preview` (opcional; gera prévia online sem publicar o site central, se previews estiverem habilitadas).

**Disable builds:** desligado.

Enquanto o Cloudflare estiver configurado para usar a branch de desenvolvimento como Production branch, alterações nela **ainda podem ir ao ar sem aprovação**. Trocar a branch é essencial.

## APK

O APK incluído no site continua sendo a versão Android já distribuída, não necessariamente correspondente à demo web atual. O workflow Android beta gera `app-debug.apk` em ZIP separadamente. O APK ainda tem assinatura de desenvolvimento; não automatizamos a publicação desse arquivo ao público nem assumimos que ele atualize preservando dados.

## Alterações de emergência

Para desfazer publicação, use o histórico de deployments do Cloudflare ou reverta a PR na branch `publicacao/exataslab`. Não substitua o site público com a branch experimental.
