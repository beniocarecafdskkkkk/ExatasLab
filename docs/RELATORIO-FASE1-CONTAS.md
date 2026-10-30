# ExatasLab — Relatório da fase 1: contas e progresso

**Data:** 30/10/2026. **Estado:** em desenvolvimento, não publicado.
**Branch:** desenvolvimento/contas-progresso-seguro.
**Revisão:** https://github.com/beniocarecafdskkkkk/ExatasLab/pull/1 (PR em rascunho).

## Entregas preparadas no código

- Autenticação experimental por código de e-mail com sessão segura e logout no Cloudflare Worker (limitada a um e-mail de teste, sem uso por alunos).
- Tabela D1 para snapshots de progresso; GET/PUT /api/progress com usuário extraído da sessão, limite de backup e revisão otimista que bloqueia sobrescrita concorrente por HTTP 409.
- DELETE /api/account exige frase de confirmação e exclui conta, progresso e sessões no banco do piloto. Não afeta o navegador.
- Limpeza periódica proposta para códigos, sessões e registros temporários expirados, sem execução remota.
- Ponte no index.html para capturar, pré-validar, exportar e restaurar backup, com tentativa de rollback das duas chaves locais originais.
- account-client.mjs e account-ui.mjs: login opcional, consulta de sessão, prévia de progresso, download do backup remoto, envio manual, restauração com confirmação, logout e exclusão.
- Atualização de cache, distribuição do site e empacotamento Android dos módulos opcionais. O login web é desativado no Android pela origem appassets.androidplatform.net. A assinatura, o pacote e o WebStorage não foram alterados.
- Entrada app-router.mjs preparada para no futuro combinar API e arquivos estáticos na origem já existente. Não foi ligada ao Worker publicado.
- Testes adicionais de cliente web, D1, exclusão e expiração, com workflow GitHub Actions sem deploy.

## Validação confirmada

- 8 testes unitários do contrato/API anteriores foram executados localmente em Node 22 e passaram.
- A sintaxe dos novos arquivos de cliente e dos scripts inline foi inspecionada pelo parser JavaScript.
- O repositório foi verificado pelo conector GitHub; mudanças restritas a branch experimental.
- A suíte completa de cliente, Worker e D1 local com Miniflare foi confirmada pelo GitHub Actions em 30/10/2026, além do build web e do bundle de preview com Wrangler --dry-run. **Ainda não houve build/instalação de APK real nem testes remotos Cloudflare.**

## Bloqueios para concluir a fase 1 de verdade

1. Manter npm ci, npm run check e npm test e testes do cliente como gates obrigatórios em cada alteração. A execução integrada do GitHub Actions já foi aprovada, mas precisa continuar verde nas mudanças seguintes.
2. Fazer inspeção de segurança e teste visual em navegador, incluindo dados locais antigos, duas contas, conflitos e rollback.
3. Criar banco de testes e Worker Cloudflare isolados **somente após aprovação específica**, aplicar migração de teste, verificar env e segredos.
4. Resolver envio de códigos para alunos. Resend com onboarding@resend.dev e apenas workers.dev não atende a turma; é necessário remetente/domínio habilitado ou outro mecanismo validado.
5. Definir política de privacidade, consentimento para estudantes menores, retenção, exportação e exclusão de dados antes de cadastro real.
6. Criar autenticação nativa segura para o APK ou outra solução revisada; cookies web não atravessam a origem local Android.
7. Provar instalação/atualização Android sem desinstalação ou perda de progresso; planejar assinatura estável.
8. Só depois aprovar incorporação na branch de desenvolvimento principal e eventual publicação do site e APK.

## Proteções que continuam valendo

- Nada foi enviado para Cloudflare nem para Resend.
- main, publicacao/exataslab e o Worker público shy-wood-d0a3 não foram alterados.
- Progresso local não é apagado por login, falha de rede, conflito ou logout.
- A fase 2 de interface e novas funções pedagógicas continua suspensa até validar a infraestrutura.


## Verificação adicional após autorização para continuar

A execução do GitHub Actions de ID 41115105789 comprovou **7 testes do cliente web aprovados**, mas o job terminou com falha no teste da PWA porque o teste não simulava a API de Cache Storage. Isso impediu os testes seguintes (Miniflare/D1 e build) de serem executados. A simulação foi corrigida no arquivo `sw-accounts.test.mjs` e a correção **foi confirmada posteriormente pelo CI**.

Como melhoria de preservação, a substituição de um backup já existente na nuvem agora solicita a exportação prévia da versão remota e uma confirmação digitada; o teste do cliente verifica a sequência de ações. A exportação solicitada pelo navegador **não garante**, por si só, que o usuário salvou o arquivo; a interface exige que ele confirme essa etapa.

Também foram acrescentados:
- `wrangler.contas-preview.example.jsonc`: configuração separada para Worker de testes, D1 isolado e ativos estáticos sob mesma origem, com `run_worker_first` dedicado a `/api` e `/api/*`.
- `app-router.test.mjs`: testes de separação entre APIs e arquivos públicos, e verificação de que a configuração de preview não aponta para o Worker público.
- `docs/TESTES-E-IMPLANTACAO-CONTAS.md`: instruções de testes e condições para uma implantação **somente após autorização separada**.
- Workflow de testes atualizado para incorporar as verificações novas.

**Atualização verificada:** a execução 41123073614 (https://github.com/beniocarecafdskkkkk/ExatasLab/actions/runs/41123073614) terminou com sucesso para cliente, Miniflare/D1, build web e compilação isolada do Worker com Wrangler --dry-run. Isso **não é um deploy real**, nem comprova entrega de e-mails ou funcionamento no Android físico.

## Preparação da Cloudflare sem acesso remoto

Foi criada uma verificação automática de segurança da configuração do Worker experimental (`scripts/validate-contas-preview.mjs`) e uma configuração sintética exclusivamente para `wrangler deploy --dry-run`. A execução CI confirma que o bundle foi gerado sem segredos, sem migração de D1 e sem publicar arquivos na Cloudflare. O arquivo `.gitignore` impede o versionamento acidental de arquivos de credenciais, configurações locais e bundles de testes.

O exemplo de preview usa o subdomínio workers.dev conhecido `kauanatanael673`, mas **o Worker de preview ainda não existe remotamente** e seus nomes/banco precisam ser conferidos na conta Cloudflare antes de criação. O roteador de preview adiciona o cabeçalho `X-Robots-Tag: noindex, nofollow, noarchive` às páginas estáticas para evitar indexação como site oficial.

Não foi identificado acesso direto à conta Cloudflare pelos conectores disponíveis nesta conversa. Portanto, não é possível afirmar que o D1 remoto tenha sido criado, migrado, ou que um Worker tenha sido publicado. A etapa remota continua condicionada à execução autenticada na conta do proprietário.
