# ExatasLab — verificação e implantação isolada de contas

**Estado: instruções para ambiente experimental. NÃO executar na produção sem nova autorização.**

## Arquitetura revisada

- Aplicativo web e APIs devem compartilhar **a mesma origem** HTTPS, para manter o cookie de sessão protegido (HttpOnly, Secure, SameSite=Strict).
- `experimental/contas/workers/app-router.mjs` encaminha `/api/*` ao módulo de contas e as demais rotas para `env.ASSETS`.
- A configuração **separada** `wrangler.contas-preview.example.jsonc` usa o nome `exataslab-contas-preview`, D1 `exataslab-auth-piloto-db`, assets `./dist` e `run_worker_first` restrito a `/api` e `/api/*`.
- O arquivo `wrangler.jsonc` da raiz corresponde ao Worker público `shy-wood-d0a3`. **Não alterá-lo nem usá-lo nos comandos desta avaliação**.
- O APK usa outra origem, `https://appassets.androidplatform.net`; o cliente web de contas continua bloqueado nele. Não desinstalar ou limpar o app.

## Evidência de teste registrada em 30/10/2026

A execução https://github.com/beniocarecafdskkkkk/ExatasLab/actions/runs/41122882148 foi concluída com **sucesso**. Incluiu testes de cliente web, Worker e D1 local com Miniflare, geração do site, validação da configuração de preview e empacotamento `wrangler deploy --dry-run`. Este comando **não publica recursos** nem acessa o D1 remoto.

O nome/URL propostos para a futura instância isolada são `exataslab-contas-preview` e `https://exataslab-contas-preview.kauanatanael673.workers.dev/`, baseados no subdomínio público conhecido do proprietário. **A URL não representa um Worker já criado**. Confirmar a disponibilidade desse nome antes de criar recursos.

Importante: o preview é outra origem. Os históricos já salvos no navegador no Worker público não aparecem automaticamente nele; testar somente com dados fictícios/arquivos de backup voluntários. Nunca fazer migração silenciosa entre origens.

A documentação da Cloudflare confirma `assets.binding` e `run_worker_first` por padrão de rota: https://developers.cloudflare.com/workers/static-assets/binding/

## Validação obrigatória antes de recursos remotos

Na raiz do repositório, na branch experimental:

```sh
node --check account-client.mjs
node --check account-ui.mjs
node --test account-client.test.mjs sw-accounts.test.mjs app-router.test.mjs
node --test scripts/validate-contas-preview.test.mjs
node scripts/build-public-site.mjs
```

Na pasta `experimental/contas/workers`:

```sh
npm ci
npm run check
npm test
```

Após instalar as dependências do Worker e construir o site, uma verificação de bundle **sem deploy** pode ser executada na raiz com `node scripts/validate-contas-preview.mjs --write-dry-run` e `./experimental/contas/workers/node_modules/.bin/wrangler deploy --dry-run --config wrangler.contas-preview.dry-run.jsonc --outdir /tmp/exataslab-contas-preview-bundle`. Esta é exatamente a operação realizada com sucesso no CI. Nunca remova `--dry-run` sem autorização para publicação.

Também é necessário inspecionar os resultados no GitHub Actions e testar manualmente um backup antigo, um usuário novo, duas contas, revisão 409, exportação, restauração cancelada, armazenamento indisponível, login/logout e exclusão. **Não promover código se houver qualquer falha**.

## Piloto Cloudflare — apenas se o proprietário aprovar especificamente

1. Confirmar que não existem recursos com os nomes de teste. Se já existirem, interromper e revisar.
2. Criar exclusivamente um banco novo `exataslab-auth-piloto-db` e um Worker novo `exataslab-contas-preview`, na conta Cloudflare autorizada.
3. Copiar **localmente** `wrangler.contas-preview.example.jsonc` para `wrangler.contas-preview.jsonc`. Inserir apenas o UUID do D1 novo e a origem HTTPS do Worker de teste. Não colocar segredos nesse arquivo.
4. Conferir a configuração e a conta antes de aplicar **qualquer** migração remota. As duas migrações experimentais são `0001_auth.sql` e `0002_progress.sql`, na pasta `experimental/contas/workers/migrations`.
5. Manter `EMAIL_ENABLED` = `false` no primeiro deploy. Cadastrar `AUTH_SECRET` e `PILOT_EMAIL` **diretamente** como segredos no Worker de teste; `RESEND_API_KEY` apenas quando houver autorização para testar e-mail.
6. Se autorizado, realizar deploy **somente** com `--config wrangler.contas-preview.jsonc`, depois conferir que o Worker público não mudou. Não adicionar CI com deploy automático.
7. Validar no hostname de teste que `/app/` carrega o app e `/api/me` exige sessão. Fazer testes usando dados fictícios e backups exportados. Uma resposta 202 ao pedido de login não comprova envio de e-mail.
8. Antes do primeiro envio real, obter autorização específica, confirmar o endereço proprietário e o status da chave Resend. Sem remetente/domínio verificado para estudantes, não é possível liberar cadastro geral.
9. Não promover a integração para `shy-wood-d0a3` sem avaliação de segurança, política de privacidade, testes com usuários e plano de reversão.

**Nenhum desses passos de deploy ou D1 remoto foi realizado automaticamente.**

## Critérios de saída da Fase 1

- Todos os testes automatizados e manuais aprovados, inclusive Android real.
- Fluxos de backup sem perda de dados, com confirmação e cópias preservadas em conflitos.
- E-mail de acesso funcional para os destinatários autorizados.
- Política de privacidade, retenção e exclusão apropriada para estudantes menores de idade.
- Identidade e atualização do APK preservadas; sessão nativa segura aprovada.
- Publicação gradual autorizada pelo proprietário, com monitoramento e rollback preparados.
