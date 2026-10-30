# ExatasLab — piloto de autenticação em Workers + D1

**Experimental, não publicado. Exige vistoria do proprietário.** Diretório independente do site público, do APK e do protótipo Python. Não contém pagamentos, Pix, assinaturas nem privilégios Plus. A branch experimental adicionou API de progresso **com sessão e controle de versões**, ainda não implantada. O Worker não lê localStorage nem acessa a base SQLite anterior.

## O que está implementado

- `POST /api/login/request`: `{ "email": "..." }`. Retorna 202 com mensagem genérica, inclusive quando o envio está desativado, o destinatário não está autorizado ou o Resend falha. 202 **não confirma entrega**.
- `POST /api/login/verify`: `{ "email": "...", "code": "12345678" }`. Emite cookie somente após confirmação.
- `GET /api/me`: dados do próprio usuário e validade da sessão. Não aceita um ID de aluno como parâmetro.
- `POST /api/logout`: `{}`; remove a sessão no banco e apaga o cookie.
- `GET /api/progress`: consulta a cópia do próprio usuário, caso autenticado (revisão 0 significa ausência de backup).
- `PUT /api/progress`: grava backup após validação e confirmação explícita no cliente; requer `expectedRevision`, retorna 409 em conflito sem mesclar ou apagar dados.
- `DELETE /api/account`: requer sessão válida e corpo `{"confirm":"EXCLUIR CONTA"}`. Exclui conta, sessões e progresso remoto; não toca no progresso local.
- `GET /`: interface de teste do login. O painel de progresso está no app web experimental, não nesta página.

A API exige `X-ExatasLab: auth-pilot`. POST exige Origin igual a `APP_ORIGIN`. GET aceita ausência de Origin (comportamento normal de fetch no mesmo site), mas rejeita Origin estrangeira e `Sec-Fetch-Site: cross-site`. Não habilita CORS entre origens. Cookie `__Host-exataslab_session`, Secure, HttpOnly, SameSite=Strict, Path=/, sem Domain. Token aleatório de 256 bits, validade absoluta de uma hora; logout revoga no D1. Nunca retorna o token no JSON.

Códigos de oito dígitos, gerados com Web Crypto e rejeição de viés, valem dez minutos e no máximo cinco tentativas. HMAC-SHA256 com segredo externo protege códigos de baixa entropia; inclui e-mail e identificador aleatório do desafio. Tokens e identificadores de rate limit também ficam como HMAC. E-mails ficam em claro no D1 e precisam de controle de acesso administrativo.

A confirmação usa um `DB.batch()` transacional: atualização condicional do desafio, criação do usuário, sessão e remoção do marcador temporário. Só o lote que adquire o desafio cria a sessão. Reenvio invalida o código anterior; uma resposta de envio antiga não ativa um desafio novo. Um código só fica utilizável depois que o Resend confirma aceitação. Falha ou timeout invalida o desafio, mesmo que o provedor tenha aceitado o e-mail antes da falha. Nova tentativa é necessária.

Limites persistentes e atômicos: 30 chamadas de login por IP a cada 10 minutos; 20 confirmações por e-mail a cada 10 minutos; 5 solicitações do proprietário por hora; 30 solicitações globais por hora; intervalo de 60 segundos entre emissões. Solicitações repetidas contam na cota mesmo sem novo envio. Limites podem produzir 429 e não são reiniciados por login. `CF-Connecting-IP` é o cabeçalho fornecido pela Cloudflare; sem ele o bucket é compartilhado. CORS não é autenticação de aplicativo nativo.

## Complementos da fase funcional (ainda não publicados)

- `0002_progress.sql` adiciona a tabela de snapshots a um **D1 de teste** com FK por usuário, limite de tamanho e revisão monotônica.
- `cleanup.mjs` e o cron diário proposto no exemplo de configuração removem desafios/sessões expirados e identificadores de limite antigos. O cron **não foi acionado remotamente**.
- `app-router.mjs` prepara o roteamento de `/api/*` para autenticação/progresso e os demais caminhos para o binding estático `ASSETS`, como base para futura integração **sob a mesma origem existente**. Não é uma configuração de deploy nem autoriza alterar o Worker público.
- Os testes incluem cenário de progressos de duas contas, concorrência, exclusão da conta, cliente web e leitura de backups.
- As operações de sincronização exigem ação do aluno; o Android continua local até existir uma sessão nativa segura.
- Antes de liberar estudantes: configurar remetente de e-mail que os alcance, política de privacidade/retenção, aprovação do banco e deploy, testes de integração e estabilidade do APK.

## Testes locais sem e-mail real

Requer Node.js 22 ou superior, npm e Python 3 para os testes antigos. Na pasta deste arquivo:

```sh
npm ci
npm run check
npm test
WRANGLER_SEND_METRICS=false npx wrangler deploy --dry-run --config wrangler.example.jsonc --outdir /tmp/exataslab-auth-bundle
```

`--dry-run` apenas empacota; não cria Worker ou D1. Os testes geram bancos locais descartáveis, com Miniflare/workerd, contas fictícias e transporte Resend simulado em memória. Não há endpoint para consultar códigos, nem impressão deles. O teste de runtime executa o Worker real com envio desligado. O restante chama o handler no Node usando o binding D1 local. Nenhum teste aqui prova entrega real de e-mail ou integração Android.

Para o protótipo anterior, na raiz do repositório:

```sh
python3 -m unittest discover -s experimental/contas -p 'test_*.py' -v
```

Não execute o `server.py` anterior como servidor público. Ele foi preservado e tem escopo diferente, incluindo snapshots e entitlements que **não foram portados**.

## Resend sem domínio próprio — verificado em 30/10/2026

A [documentação oficial](https://resend.com/docs/knowledge-base/403-error-resend-dev-domain) informa que `resend.dev` é para testes e envia apenas ao endereço associado à conta Resend. Para outros destinatários é necessário verificar domínio próprio e alterar o remetente. O endereço workers.dev serve para hospedar o Worker; não equivale a domínio de e-mail verificado.

O código fixa `ExatasLab <onboarding@resend.dev>` como remetente e exige um único `PILOT_EMAIL`. Não existe opção de liberar alunos por configuração. Não há promessa de envio aos alunos sem domínio próprio. A confirmação do endereço cadastrado na conta Resend e a criação de nova chave serão feitas pelo proprietário, no painel; nenhuma chave deve ser enviada pelo chat.

## Plano concreto de implantação — somente após autorização separada

Recursos propostos: **um Worker `exataslab-auth-piloto` e um D1 `exataslab-auth-piloto-db` novos**. Sem rotas de domínio, sem conexão a Git, sem builds automáticos, sem alteração de `shy-wood-d0a3`. Se esses nomes já existirem, pare e escolha nomes novos antes de continuar. Não reutilize base ou Worker existentes.

1. Revisar este código, relatório e resultados. Autorizar explicitamente a criação desses dois recursos, aplicação da migração no banco novo e publicação do piloto com envio desligado. Depois, autorizar separadamente o teste de envio ao proprietário.
2. No computador, obter a branch `desenvolvimento/exataslab-4-0`. Abrir terminal **nesta subpasta**, executar `npm ci`, copiar `wrangler.example.jsonc` para `wrangler.jsonc`. Nunca executar comandos a partir do wrangler da raiz: ele aponta para o site público.
3. Após autorização, entrar na própria conta Cloudflare com `npx wrangler login` e conferir a conta com `npx wrangler whoami`. Se a autorização pedir ampliar permissões existentes, interromper e revisar; não alterar credenciais ou permissões por conta própria.
4. Criar o banco novo:

   ```sh
   npx wrangler d1 create exataslab-auth-piloto-db --config wrangler.jsonc
   ```

   Copiar somente o UUID retornado para `database_id`. Manter binding `DB`, nome e pasta de migrações. Preencher `APP_ORIGIN` com a URL HTTPS exata do Worker de teste, sem barra final ou caminho. Manter `EMAIL_ENABLED` como string `"false"`. Não incluir o site público nessa origem.
5. Aplicar a migração **somente ao D1 novo autorizado**:

   ```sh
   npx wrangler d1 migrations apply exataslab-auth-piloto-db --remote --config wrangler.jsonc
   ```

   Esse é um comando remoto e **não foi executado nesta entrega**. Conferir nome/UUID/conta antes de confirmar.
6. Publicar apenas o novo Worker, ainda desabilitado para e-mail:

   ```sh
   npx wrangler deploy --config wrangler.jsonc
   ```

   Sem segredos a aplicação responde 503 de forma fechada; isso é esperado até o próximo passo. Não conectar a branch a Workers Builds e não reativar os builds do site.
7. No painel Cloudflare, abrir **o Worker de teste**, Settings → Variables and Secrets, e cadastrar como segredos:

   | Nome | Valor a cadastrar diretamente no painel |
   |---|---|
   | `AUTH_SECRET` | 64 caracteres hexadecimais aleatórios, exclusivos do piloto |
   | `PILOT_EMAIL` | E-mail exato associado à conta Resend |
   | `RESEND_API_KEY` | Nova chave Resend criada pelo proprietário |

   Para gerar `AUTH_SECRET` no próprio computador: `openssl rand -hex 32`. Não compartilhar a saída no chat, não versionar e não reutilizar a chave excluída. Alternativa de cadastro por terminal: `npx wrangler secret put NOME --config wrangler.jsonc`, digitando o valor na entrada interativa. Não colocar valores na linha de comando, HTML, APK, `.jsonc` ou Git. Rotacionar AUTH_SECRET invalida códigos e sessões existentes e reinicia a identificação dos buckets de limites.
8. Com envio desligado, abrir a URL de teste. Vistoriar layout, solicitação e mensagens; nenhuma solicitação deve gerar e-mail. Conferir que o site público e o progresso continuam intactos.
9. **Somente após autorização de um envio real**, definir `EMAIL_ENABLED` como `"true"` no piloto, confirmar o e-mail proprietário e solicitar um código. Conferir spam, login, consulta de sessão, logout, rejeição após logout, expiração e reenvio. Não repetir rapidamente: há cotas. Uma resposta 202 não comprova envio; em falha, conferir o painel do Resend diretamente, sem copiar códigos, chaves ou detalhes sensíveis para logs/chat. Ao encerrar a vistoria, voltar `EMAIL_ENABLED` para `"false"`.

Nenhum desses passos externos foi executado. Migrações não devem ser aplicadas ao SQLite antigo. Para desativar o piloto, desligar envio e, mediante decisão específica, remover Worker/banco de teste; isso não exige mexer no site público.

## Integração futura preservando web e APK

**Web:** preferir API sob a mesma origem atual do aplicativo (por exemplo `/api/auth/`) numa futura mudança aprovada do Worker público, com banco e configuração revisados. Isso permite cookie host-only e evita dependência de cookies de terceiros. Não mudar a origem do aplicativo: localStorage pertence à origem. Um Worker separado não compartilha cookie host-only com o site. Usar fetch com credentials não vence SameSite nem bloqueio de cookies de terceiros.

Se for indispensável API em outra origem, será necessário projeto separado: allowlist exata, preflight OPTIONS, Access-Control-Allow-Origin com origem específica, Allow-Credentials, Vary: Origin e proteção CSRF. Nunca `*`, `null` ou reflexão arbitrária de Origin. SameSite=None; Secure por si só não resolve bloqueios de cookies de terceiros. Este piloto deliberadamente não implementa esse caminho.

**APK atual:** `MainActivity.java` usa WebViewAssetLoader e a origem `https://appassets.androidplatform.net/assets/index.html`; o JavaScript bridge atual é para backups. Requisições a workers.dev seriam entre sites, e links HTTPS externos abrem fora do WebView. Não basta trocar a URL da API ou habilitar cookies de terceiros. Manter package ID, assinatura, origem do WebView e dados da instalação existentes; não desinstalar para atualizar, não limpar WebStorage ou dados do aplicativo.

Para sessão nativa futura, avaliar cliente HTTPS nativo com token opaco revogável, armazenado em armazenamento privado criptografado com chave protegida pelo Android Keystore, nunca em localStorage. Não devolver o token para JavaScript. Qualquer ponte deverá ser mínima, restrita ao documento/origem confiável, sem navegação arbitrária, com revisão própria. Este piloto só emite cookie: não entrega esse protocolo nativo nem o APK integrado.

**Progresso:** antes de qualquer migração, oferecer backup JSON voluntário e verificar restauração com dados fictícios. Login deve ser opcional. Sessão expirada, falha de rede e logout não apagam dados locais. Um usuário antigo continua estudando e exportando seus dados sem login. Em dispositivo compartilhado, não associar o progresso local automaticamente à conta que entrou. Uma eventual sincronização precisa de consentimento explícito, prévia de diferenças, versões, detecção de conflito e reversão. Nunca somar XP automaticamente ou substituir backups. Toda futura consulta de progresso deve derivar o ID de aluno da sessão validada no servidor; dados de localStorage não concedem privilégios pagos.

## Limitações e operação

Ainda requerem vistoria: navegador real e cookies HTTPS, entrega Resend, D1 remoto, comportamento no Android e preservação de progresso em atualização real. Não há sincronização, administração de contas, exclusão de conta ou renovação de sessão. Não há cobrança.

Os registros expirados deixam de autorizar acesso, mas não são apagados automaticamente. Antes de ampliar além do piloto, definir retenção, limpeza periódica de sessões/desafios/buckets, política de dados e processo de exclusão. Limites por IP não impedem botnets ou esgotamento de cotas; um atacante pode consumir a pequena cota global e impedir temporariamente o proprietário de entrar. Avaliar proteção adicional antes de abrir a alunos. O e-mail prova acesso à caixa postal, não identidade civil.

O código não usa console/logs de credenciais. Observability fica desativada no exemplo; não habilitar captura de corpos, cookies ou cabeçalhos de autenticação. O Resend recebe o destinatário e o código para entrega; revisar retenção e acesso no provedor antes de ampliar o uso.

Referências consultadas: [Resend — restrição do domínio de teste](https://resend.com/docs/knowledge-base/403-error-resend-dev-domain), [Cloudflare D1 — batch e rollback](https://developers.cloudflare.com/d1/worker-api/d1-database/). A leitura foi obtida diretamente por HTTPS, pois o serviço de busca estava retornando erro.
