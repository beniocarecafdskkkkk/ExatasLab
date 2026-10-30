# Autenticação própria com envio pelo Resend ou SMTP — piloto

Código preparado em 30/10/2026. Nenhuma mensagem real enviada, conta externa criada ou configuração pública alterada.

## Arquitetura implementada

O ExatasLab gera, valida e invalida os códigos e controla as sessões. O Resend (API HTTPS) ou um provedor SMTP apenas entrega a mensagem. Não usamos provedor externo de identidade. O banco só cria o aluno depois da confirmação do código.

O modo padrão continua `console` e aceita apenas endereços `.test`. Os modos `resend` e `smtp` aceitam e-mails reais, nunca imprimem o código e exigem segredo separado do banco e origem HTTPS. Resend usa HTTPS; SMTP exige TLS criptografado. Na falta de configuração, encerra sem cair silenciosamente no modo de testes.

## Configuração necessária no servidor

Definir no gerenciador de segredos/ambiente, sem colocar valores reais no Git ou no aplicativo:

| Variável | Conteúdo |
| --- | --- |
| EXATASLAB_RESEND_API_KEY | Chave secreta de envio criada no Resend; segredo somente no servidor (modo `resend`) |
| EXATASLAB_MAIL_FROM | Remetente. `onboarding@resend.dev` é apenas para o teste limitado do Resend; para estudantes, usar endereço de domínio verificado |
| EXATASLAB_SMTP_HOST | Servidor informado pelo provedor |
| EXATASLAB_SMTP_PORT | Normalmente 587 para STARTTLS ou 465 para TLS implícito; confirmar no provedor |
| EXATASLAB_SMTP_TLS | `starttls` ou `ssl`; texto puro recusado |
| EXATASLAB_SMTP_USERNAME | Usuário SMTP |
| EXATASLAB_SMTP_PASSWORD | Credencial SMTP restrita ao envio |
| EXATASLAB_AUTH_SECRET | Segredo aleatório de pelo menos 64 caracteres, distinto da senha SMTP |
| EXATASLAB_PUBLIC_ORIGIN | Origem HTTPS exata, por exemplo `https://contas.seudominio.com`, sem barra final/caminho |

O provedor pode exigir validação de domínio/remetente e registros SPF/DKIM. Configurar DMARC e testar entrega antes do piloto. Nenhum fornecedor ou plano foi contratado. Não enviar senhas pelo chat; cadastrá-las no ambiente de hospedagem escolhido.

Depois de configuradas as variáveis e o proxy HTTPS:

```bash
python3 experimental/contas/server.py --email-mode resend --db /caminho/privado/contas-piloto.sqlite3
```

Usar banco separado do laboratório. O processo escuta somente em 127.0.0.1:8788. O proxy deve preservar Host com a origem configurada e não expor a porta Python. O cookie exige HTTPS, HttpOnly e SameSite Strict. O front-end do piloto e a API precisam da mesma origem; isso ainda não integra automaticamente o site atual ou o Android.

Não há arquivo .env carregado automaticamente. `.env*` é ignorado por precaução. Definir variáveis pelo ambiente de execução. O segredo de autenticação deve ser guardado com segurança; sua troca invalida sessões e códigos existentes. O SQLite não tem criptografia de disco implementada por este código.

## Limites e comportamento de entrega

- Código: oito dígitos, dez minutos, cinco tentativas, uso único.
- Reenvio: intervalo de 60 segundos, cinco emissões por e-mail por hora.
- Serviço: máximo de 100 emissões por hora no piloto.
- API: 30 solicitações de login por endereço de conexão em dez minutos. Atrás de proxy, todos podem compartilhar o mesmo endereço; não confiamos em X-Forwarded-For enviado pelo cliente. Antes de escalar, aplicar limites na borda e uma integração de proxy confiável.
- Resposta não informa se a conta já existia. Código somente na mensagem; nenhum código ou credencial no JSON ou logs SMTP.
- Falha/timeout de entrega invalida o código e retorna erro genérico 503. Não há retentativa automática com código antigo, pois uma falha pode ocorrer depois da aceitação da mensagem pelo SMTP.
- SMTP aceitar a mensagem não comprova chegada à caixa de entrada. Ainda falta teste real de spam, atraso, rejeição e entrega em provedores diferentes.
- Endereços têm suporte ASCII no nome local e IDNA no domínio; não há remoção de pontos/aliases específicos de Gmail ou outros provedores. Política atual trata o endereço completo sem distinção de maiúsculas.

## Testes

```bash
PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s experimental/contas -p 'test_*.py' -v
```

Chamadas Resend/SMTP são simuladas nos testes. Verificam STARTTLS antes da autenticação, certificado com hostname obrigatório, TLS implícito, recusa de configuração insegura, cabeçalhos, falha sem vazamento, invalidação, limites, HTTPS, cookie Secure e segredo fora do banco.

## Pendências antes de abrir aos estudantes

Este servidor de laboratório usa HTTPServer serial com SQLite. Não é um servidor de produção nem um Worker Cloudflare. Portar para um runtime/servidor de produção com concorrência e transações adequadas; definir a hospedagem antes de implantar. O envio síncrono pode bloquear solicitações até o timeout. Não compartilhar esta instância publicamente.

Faltam infraestrutura de produção, integração com o APK/site, recuperação/exportação/exclusão de conta, política de retenção, limpeza de sessões/códigos expirados, monitoramento, backups externos com restauração testada e avaliação de privacidade para menores. Acesso ao e-mail dá acesso à conta; não protege contra comprometimento da caixa postal. Mudança de e-mail e vinculação de identidades ainda não foram implementadas.

Para contas reais, e-mail e banco devem ser protegidos operacionalmente; dados de progresso continuam não verificados pedagogicamente. Assinaturas reais e pagamentos continuam fora desta etapa.

## Resend

A API HTTPS usada é `POST https://api.resend.com/emails`; a chave vai somente no cabeçalho `Authorization: Bearer`, nunca no corpo, HTML, APK ou repositório. A resposta precisa conter um ID de mensagem antes de considerar a solicitação aceita. O modo `resend` requer `EXATASLAB_RESEND_API_KEY`, `EXATASLAB_MAIL_FROM`, `EXATASLAB_AUTH_SECRET` e `EXATASLAB_PUBLIC_ORIGIN`. Ainda roda apenas no laboratório Python; a hospedagem Cloudflare Workers exige portar o endpoint para Worker e guardar a chave como secret do Worker.

O remetente de onboarding mostrado pelo Resend é destinado a testes limitados; a captura de tela mostrava envio ao próprio endereço da conta. Para mandar códigos aos alunos, será necessário um domínio verificado e remetente autorizado no Resend, além de autenticar o domínio conforme as instruções que o painel apresentar. Não colocar a chave em código. A chave que apareceu numa captura deve ser revogada; depois de concluir a adaptação e configurar o Worker, criar uma nova chave restrita ao envio.
