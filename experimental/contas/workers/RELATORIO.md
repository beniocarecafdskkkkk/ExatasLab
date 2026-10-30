# Relatório — adaptação experimental Workers/D1

Data: 30/10/2026, horário de São Paulo. Estado: implementação local testada, não publicada e não vistoriada pelo proprietário.

## Repositório e limites

Repositório `beniocarecafdskkkkk/ExatasLab`. Base verificada pela API GitHub:

| Branch | SHA antes da alteração |
|---|---|
| desenvolvimento/exataslab-4-0 | d14abfc284d6561f8ae7144bf2ec2f18dc25f69a |
| main | 60ecd18e96fe71eccdaddce8976a9f595e1d2f45 |
| publicacao/exataslab | 859ec367d0f2a2d861ce05ffebbf75be3cdf4369 |

A API informa `protected:false` para as três branches. Isso não muda a política do proprietário: main e publicacao/exataslab continuam intocáveis. Nenhuma permissão foi alterada.

O clone HTTPS pelo terminal não teve credenciais. Foram obtidas cópias dos arquivos relevantes pelo conector GitHub, fixadas no SHA da base. A entrega é adicionada pela API à árvore completa original; não substitui o repositório por essa cópia parcial. Nenhum AGENTS.md foi encontrado na árvore consultada.

Workflows inspecionados: `android-beta.yml`, `demo-review.yml`, `seed-public-site.yml`. Seus filtros de push não incluem `experimental/contas/workers/`. Nenhum workflow foi editado ou disparado manualmente. Não foi consultado nem alterado o painel de Workers Builds; a ausência de publicação depende de manter a configuração desativada informada pelo proprietário. O wrangler da raiz aponta para `shy-wood-d0a3` e foi preservado. A configuração experimental não é usada por ele.

## Mudanças

Adicionados somente arquivos em `experimental/contas/workers/`:

- `worker.mjs`: API própria de códigos, rate limits D1, sessões e adaptador HTTP Resend.
- `ui.mjs`: página isolada para solicitar código, entrar, consultar sessão e sair.
- `migrations/0001_auth.sql`: quatro tabelas novas e índice de expiração, sem dados ou segredos.
- `wrangler.example.jsonc`: Worker/banco de teste com UUID placeholder, envio e observabilidade desligados, sem rotas do público.
- `auth.test.mjs`, `package.json`, `package-lock.json`: testes e dependências fixadas.
- `.gitignore`: impede versionamento de configuração local, segredos e bancos/cache do emulador.
- `README.md`: guia em português, segurança, limites do Resend, passos externos condicionados à autorização e plano web/APK.
- Este relatório.

O Python/SQLite e todos os seus arquivos foram preservados. A adaptação porta **autenticação**, não snapshots, entitlements ou sincronização do protótipo. Não há endpoint de progresso, usuário-alvo fornecido pelo cliente ou concessão de privilégios pagos.

## Validações executadas

| Verificação | Resultado | Natureza |
|---|---|---|
| `python -m unittest discover -s experimental/contas -p 'test_*.py' -v` | 35/35 passaram | Python/SQLite local; SMTP/Resend simulados; testes HTTP locais |
| `npm test` na pasta workers | 13/13 passaram | Handler Node + D1 emulado; Resend substituído por função em memória |
| Teste `Worker real no workerd local` incluído nos 13 | Passou | Módulo Worker executado no workerd local; API e página; envio desligado |
| `npm run check` | Passou | Sintaxe de worker.mjs e ui.mjs |
| `wrangler deploy --dry-run --config wrangler.example.jsonc` | Passou | Empacotamento local; não é implantação |

Ambiente: Node 24.22.1, Python 3.12.14, Miniflare 4.20260730.0 e Wrangler 4.156.0. A compatibility_date escolhida é 2026-07-30, suportada pelo emulador fixado; não exige recursos posteriores. A instalação inicial do Miniflare 5 beta tinha API diferente; a suíte foi ajustada para uma versão 4 fixada e reexecutada. Os resultados acima correspondem à versão final.

Cobertura relevante: normalização/validação; aleatoriedade em formato esperado; código e sessão armazenados como HMAC; usuário criado após confirmação; cookie protegido; consulta GET sem Origin; uso único; oito confirmações concorrentes com uma sessão; cinco erros concorrentes bloqueando acerto; expiração nos limites; cooldown, reenvio e invalidação anterior; limites atômicos; falhas simuladas do transporte e resposta malformada; envio desligado; destinatário único; resposta sem enumerar contas; origem/CSRF/tamanho/JSON; bloqueio de rotas de progresso; sessão forjada; isolamento de dois usuários fictícios; logout sem revogar a outra conta; rollback de lote quando a criação da sessão falha.

## Não executado / pendências

- Nenhum envio real, nova chave, recurso externo, migração remota ou deploy.
- Nenhum teste contra o site público ou banco real.
- Nenhuma vistoria visual em navegador real, teste de cookie HTTPS real, Android/WebView ou atualização do APK.
- Testes gerais da raiz e compilação Android não foram executados; não houve alteração desses componentes.
- O banco D1 remoto e a entrega do Resend ainda dependem do piloto autorizado; emulação não prova o comportamento completo em produção.
- Preservação de dados reais não foi testada em dispositivo. É garantido apenas que esta entrega não introduz código de leitura/gravação de progresso nem altera os arquivos do aplicativo.

## Riscos e decisões pendentes

1. Sem domínio próprio verificado, Resend só permite o destinatário proprietário. Confirmado na documentação oficial em 30/10/2026; não há liberação para alunos.
2. Falha de envio retorna 202 genérico e invalida o desafio. Isso evita detalhes internos e distinção de contas, mas exige verificar entrega e painel do provedor durante a vistoria.
3. A cota global pequena pode ser esgotada por terceiros. A proteção é adequada para um piloto fechado, não equivale a defesa completa contra abuso distribuído.
4. E-mails são dados pessoais em claro no D1. Definir retenção, exclusão e acesso administrativo antes de ampliar. Sessões expiradas são recusadas, mas ainda não há limpeza automática de tabelas.
5. A interface e a API usam a mesma origem. Integração no site público e APK não está pronta e exige decisões distintas; documentação detalha cookies de terceiros, CORS, WebViewAssetLoader e armazenamento nativo.
6. Credenciais não existem nesta entrega. O proprietário deverá cadastrá-las diretamente no servidor somente depois de aprovar o plano do README; não enviá-las no chat.
7. Testes automatizados não substituem vistoria e aprovação do proprietário. Não fazer merge para publicação por causa deste resultado.

Próxima decisão concreta: revisar o código e aprovar (ou ajustar) a criação isolada de `exataslab-auth-piloto` + `exataslab-auth-piloto-db`, migração apenas no banco novo e deploy com e-mails desligados. A autorização de envio real é uma etapa posterior.
