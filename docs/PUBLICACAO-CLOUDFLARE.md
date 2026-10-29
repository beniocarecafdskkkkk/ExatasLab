# ExatasLab — Fluxo de publicacao com aprovacao humana

**Status:** preparacao para conectar o Worker existente. O GitHub esta pronto; configure o Cloudflare conforme abaixo.

## Branches

| Branch | Funcao | Publica na internet? |
|---|---|---|
| `desenvolvimento/exataslab-4-0` | Desenvolvimento + demos automaticas em ZIP | **Nao** (somente depois de alterar a branch de producao no Cloudflare) |
| `publicacao/exataslab` | Versoes aprovadas | **Sim**, pelo Cloudflare Workers Builds |
| `main` | Codigo estavel legado, preservado | Nao |

O Worker existente e `shy-wood-d0a3`, endereco:
`https://shy-wood-d0a3.kauanatanael673.workers.dev/`.

## Configurar Cloudflare (obrigatorio)

No painel Cloudflare > Workers & Pages > `shy-wood-d0a3` > **Settings > Builds**, configure o repositório `beniocarecafdskkkkk/ExatasLab`:

- **Production branch:** `publicacao/exataslab` (NAO use `desenvolvimento/exataslab-4-0`).
- **Build command:** `node scripts/build-public-site.mjs`.
- **Deploy command:** `npx wrangler deploy`.
- **Root directory:** raiz do repositório.
- **Disable builds:** desligado.

Se já conectou a branch de desenvolvimento, altere a branch em **Settings > Builds > Branch control**, antes de continuar editando o aplicativo. Sem essa alteração, pushes de desenvolvimento ainda podem atualizar o site público.

Pode habilitar previews para outras branches com o comando `npx wrangler preview`, que nao deve promover a preview para producao.

## Como chegam as demos ao computador

Toda atualização relevante na branch `desenvolvimento/exataslab-4-0` dispara o workflow GitHub Actions `demo-review.yml`, que:

1. Roda `node scripts/build-public-site.mjs`, valida recursos e JavaScript.
2. Gera `ExatasLab-DEMO-para-aprovar` para baixar em ZIP.
3. Inclui o site, `INICIAR-DEMO-LINUX.sh`, relatorio do que mudou e checklist de revisao.
4. Nao faz deploy do site publico.

Para baixar manualmente: https://github.com/beniocarecafdskkkkk/ExatasLab/actions/workflows/demo-review.yml
Abra a última execução verde, baixe o artefato e extraia-o, depois rode `bash INICIAR-DEMO-LINUX.sh`.

### Recebimento automático opcional no Pop!_OS

Depois de baixar uma demo e extrair, instale **GitHub CLI** e faça login na sua conta privada:

```bash
sudo apt update && sudo apt install gh
gh auth login
bash RECEBER-DEMO-LINUX.sh --instalar
```

O receptor usa um timer pessoal do systemd para verificar novas demos a cada 30 minutos e baixar o pacote para `~/Downloads/ExatasLab-Demos/<run-id>/`.
Ele nao publica, nem executa a demo automaticamente. O app precisa ser aberto pelo usuario. Para desativar:

```bash
bash RECEBER-DEMO-LINUX.sh --desativar
```

Se o arquivo original nao estiver disponivel, a copia do receptor fica em `~/.local/share/exataslab/receber-demo-linux.sh` e aceita `--desativar`.

## Como aprovar uma versao

1. Teste a demo e confira `RELATORIO-DA-VERSAO.txt` e `COMO-AVALIAR.md`.
2. **Se aprovar**, crie uma PR com base `publicacao/exataslab` e compare `desenvolvimento/exataslab-4-0`:
   https://github.com/beniocarecafdskkkkk/ExatasLab/compare/publicacao/exataslab...desenvolvimento/exataslab-4-0?expand=1
3. Revise os arquivos e clique **Merge pull request** somente quando autorizar.
4. Cloudflare executa build/deploy nessa branch e atualiza o mesmo dominio do Threads.

Se rejeitar, nao clique Merge. Solicite ajustes na branch de desenvolvimento e reveja o proximo ZIP. Evite commits diretos na branch de publicacao, ou configure regras de protecao para impedir que colaboradores burlem a revisao.

## APK Android

O APK da pagina publica esta fixo em `site-public/downloads/ExatasLab-4.0-Beta.apk`, e o checksum esta em `site-public/downloads/SHA256.txt`.
Isso NAO gera uma atualizacao automatica do Android. APKs experimentais novos sao criados pelo workflow Android, separadamente; nova assinatura debug pode impedir a atualizacao sem desinstalar. Exporte seu backup antes.

## Integridade e preservacao

`scripts/build-public-site.mjs` copia os arquivos para `dist/` e rejeita falta de recursos, ausencia de links e checksum do APK divergente. O app web e distribuido em `/app/`, e a landing page do Threads continua na raiz.

A branch `main` nao foi modificada neste fluxo.
