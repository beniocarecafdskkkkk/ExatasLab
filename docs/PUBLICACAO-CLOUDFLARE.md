# Publicação automática do ExatasLab no Cloudflare Workers

- Worker existente: `shy-wood-d0a3`.
- URL: `https://shy-wood-d0a3.kauanatanael673.workers.dev/`.
- Repositório privado; branch beta: `desenvolvimento/exataslab-4-0`. Não alterar a `main`.

## Primeiro uso

1. A GitHub Action `seed-public-site.yml` recupera a página pública atual e o APK original, valida os arquivos e grava a pasta `site-public/` na branch beta.
2. **Espere a execução ficar verde e confira a existência de `site-public/index.html` e `site-public/downloads/ExatasLab-4.0-Beta.apk`.**
3. Cloudflare > Workers & Pages > `shy-wood-d0a3` > Settings > Builds > Connect.
4. Repository: `beniocarecafdskkkkk/ExatasLab`. Production branch: `desenvolvimento/exataslab-4-0`.
5. Disable builds: OFF. Root directory: raiz do repositório.
6. **Build command**: `node scripts/build-public-site.mjs`
7. **Deploy command**: `npx wrangler deploy`
8. Clique em Connect. Se a conexão não disparar o primeiro build, um commit novo na branch beta iniciará a publicação.

O script recusa o deploy se faltarem página, JS, ícones ou APK, ou se o SHA-256 do APK não corresponder ao checksum.

## Atualizações

Edite `index.html` ou os arquivos `.js` da raiz e envie um commit na branch beta. O build copia tudo para `dist/app/` e publica no mesmo endereço. Para mudar a página de divulgação, edite `site-public/index.html`.

O APK de `site-public/downloads/` permanece fixo até ser substituído intencionalmente. Atualizá-lo exige conferir assinatura, versão e SHA-256. O APK atual é de depuração e novas assinaturas podem exigir reinstalação; exporte backups antes.

`seed-public-site.yml` serve só para a importação inicial dos arquivos do site antigo e um artefato GitHub Actions com prazo de expiração; não precisa ser executado novamente.
