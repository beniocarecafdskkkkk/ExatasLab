# ExatasLab — fase funcional antes da modernização visual

Data: 30/10/2026. Status: código experimental preparado, **sem deploy**, sem migração remota e sem alteração no site público/APK.

## Prioridade definida

Primeiro concluir as funcionalidades essenciais (contas, preservação e sincronização de dados, suporte web/Android, segurança e testes). **Somente depois** revisar interface e propor novas funcionalidades pedagógicas.

## Entrega técnica desta fase

1. `progress-contract.mjs`: validação **estrutural** dos snapshots em formato de backup JSON já usado pelo ExatasLab, limite de 256 KiB, revisão de conflitos sem mesclagem automática. Não modifica o navegador nem calcula benefícios.
2. `progress-api.mjs`: duas rotas, `GET /api/progress` e `PUT /api/progress`, acionadas apenas após autenticação por cookie do servidor no piloto. O ID do aluno vem da sessão (não é fornecido pelo cliente). Cada gravação exige `expectedRevision`; alteração concorrente retorna HTTP 409 sem substituir a versão armazenada.
3. `migrations/0002_progress.sql`: tabela isolada `auth_progress`, referenciada por `auth_users`, com versão e data. **Não executar em produção ou no D1 remoto antes de vistoria e aprovação.**
4. Testes do contrato e da API com banco simulado; teste adicional do fluxo integrado usando Miniflare/D1 para rodar via `npm test` quando dependências estiverem instaladas.

O servidor só armazena dados fornecidos pelo aluno. Não autentica nota, XP, pontos nem concede assinatura Plus; nenhum valor do snapshot pode autorizar benefícios. O conteúdo pode conter dados pessoais e requer política de privacidade, retenção e exclusão antes de produção.

## Dependências para o aplicativo principal

- O Worker público `shy-wood-d0a3` serve o aplicativo em `/app/`, enquanto o piloto roda em outro host. Cookies `SameSite=Strict` e sem domínio do piloto **não atravessam origens**; não ligar a aplicação web à URL separada com um `fetch` improvisado.
- Uma integração futura aprovada deverá oferecer autenticação e progresso sob a **mesma origem** do aplicativo web (por exemplo caminhos `/api/...` no Worker público), mantendo a origem `/app/` e os dados existentes de `localStorage`.
- No Android, `MainActivity.java` utiliza `WebViewAssetLoader` e a origem `appassets.androidplatform.net`. O aplicativo precisa de um desenho de sessão próprio para clientes nativos, sem expor token no JavaScript nem mover a origem já utilizada. Não fazer desinstalação, limpeza de WebStorage ou troca de package ID/assinatura.
- O provedor Resend em `onboarding@resend.dev` está restrito ao endereço de teste. Não é possível liberar login por e-mail a todos os alunos sem resolver remetente/domínio ou adotar outro método autorizado.

## Política para preservação de progresso

1. Login deve continuar **opcional**.
2. Antes da primeira associação de dados locais à conta, mostrar prévia e pedir consentimento, permitindo exportar o backup original.
3. Jamais subir automaticamente dados de um dispositivo compartilhado; nunca baixar e substituir dados locais silenciosamente.
4. HTTP 409 indica conflito: manter os dois backups e pedir escolha informada. Nada de somar XP, respostas ou títulos de forma automática.
5. Falta de rede, sessão expirada, erro no servidor ou logout **não apagam** progresso local.
6. Antes de importar um snapshot recebido, validar novamente pela lógica atual do app, incluindo revisões do banco de questões e dados da Biblioteca do Conhecimento.
7. Verificar backups existentes e um aparelho Android de teste antes da publicação.

## Checklist de conclusão (ainda pendente)

- [ ] Executar `npm ci && npm test` do Worker experimental (inclui suíte com Miniflare), revisar resultados reais.
- [ ] Revisão de segurança: limites de taxa, quotas, retenção/exclusão, exportação pelo aluno e direitos de dados pessoais.
- [ ] Vistoria e aprovação da migração D1 em ambiente de teste, depois implantação isolada.
- [ ] Preparar API de mesma origem para o aplicativo principal sem mudar o site público ou perder `localStorage`.
- [ ] Interface opcional de contas e comparador de backups com confirmação explícita.
- [ ] Adaptar autenticação e sincronização do APK Android com testes em dispositivo real.
- [ ] Resolver envio de e-mails a alunos e validar cadastro, login, logout, expiração e recuperação de acesso.
- [ ] Revisão do visual e novas funcionalidades pedagógicas, após estabilização da etapa funcional.

## Comandos para teste local

Dentro de `experimental/contas/workers`:

```sh
npm ci
npm run check
npm test
```

Nenhum comando `wrangler deploy` ou `d1 migrations apply --remote` faz parte desta entrega.