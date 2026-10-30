# Contas e progresso — protótipo local experimental

Implementado em 30/10/2026. Não publicado.

**Atualização:** autenticação própria com entrega por Resend/SMTP e modo HTTPS preparada. Consulte [SMTP.md](SMTP.md) para requisitos, testes e limites. As instruções abaixo descrevem o modo console local. Sem dependências Python externas.

## Executar no Mac ou Pop!_OS

Requer Python 3 instalado. Na raiz do repositório:

```bash
python3 experimental/contas/server.py
```

Abra http://127.0.0.1:8788. Use `aluno@exemplo.test`, solicite o código e copie os oito dígitos exibidos no terminal. Não há envio de e-mail. Escolha “Usar exemplo fictício”, salve e baixe o backup. Saia e entre com outra conta `.test` para verificar a separação dos dados. Encerre com Ctrl+C.

O servidor escuta somente em 127.0.0.1. Não é acessível pelo celular em outro aparelho. Não expor por túnel, proxy, rede pública ou hospedagem. O banco SQLite local fica ao lado do script e está excluído do Git; contém dados de teste. Não inserir dados reais.

## Implementado

- Conta identificada por UUID, associada a e-mail normalizado `.test`.
- Código aleatório de oito dígitos, válido por dez minutos, uso único, cinco tentativas e intervalo de um minuto entre emissões por endereço.
- Códigos e sessões armazenados como HMAC; segredo local persistente no banco. Sessões de uma hora, logout com revogação, cookie HttpOnly/SameSite Strict.
- API resolve a identidade pela sessão; não aceita um identificador de aluno para escolher o proprietário dos dados.
- Snapshots de backup schemaVersion 1, até 5 MB, transacionais e preservados por versão. Armazena os dados de estudo exatamente, sem somar XP e sem alterar o armazenamento do app antigo.
- Escrita exige a revisão consultada. Dispositivo desatualizado recebe 409, sem sobrescrita. Chave idempotente por conta permite repetir um envio que perdeu a resposta.
- Estado Plus deriva exclusivamente da tabela do servidor e da hora do servidor. Não há rota pública para conceder assinatura nem pagamento real. Os testes criam o benefício diretamente no banco de teste.
- Interface de laboratório para login, envio, consulta e download. Sem recursos externos nem Analytics.
- Validação de Host, Origin e cabeçalho customizado; nenhum CORS liberado; respostas não armazenáveis em cache.

## Contrato da API

POST /api/login/request: email. POST /api/login/verify: email e code.
GET /api/me: identificador e situação Plus. POST /api/logout: encerra sessão.
GET /api/progress: snapshot atual. GET /api/progress/N: versão anterior da própria conta.
POST /api/progress: backup, baseRevision e requestId. Cookie de sessão obrigatório.

## Validação

```bash
PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s experimental/contas -p 'test_*.py' -v
```

19 testes: unidade com SQLite real e integração HTTP com processo local. Cobrem uso único, prazo, tentativas, reenvio de códigos, logout, sessão expirada, isolamento de contas, backup completo, histórico, persistência, conflito entre dispositivos, idempotência, tamanho/schema, Plus adulterado no cliente, expiração no servidor, cookies, origem e Host.

Não substituem vistoria em navegador real, teste Android ou auditoria de segurança. Os workflows existentes não executam esta pasta automaticamente.

## Limites e próximos passos

Este é um laboratório de comportamento, não o backend de produção do Cloudflare. Usa servidor Python serial e SQLite; não está integrado ao app, ao APK ou ao Worker público. O build público não inclui esta pasta.

Antes de produção: escolher provedor de identidade e entrega de e-mails, migrar os contratos para API hospedada com banco apropriado, HTTPS e cookie Secure; definir estratégia de sessão no Android; limitação global/por IP, limpeza de registros expirados, monitoramento e recuperação. A emissão em terminal é exclusiva desta demo.

A validação de backup verifica envelope e tamanho, mas não certifica acertos, XP ou conteúdo pedagógico. Os dados importados não autorizam pagamentos, rankings competitivos ou benefícios. Preservamos campos do histórico para não descartá-los; produção precisa de inventário e esquema por campo, limites de profundidade e política de minimização.

Conflitos são rejeitados, não mesclados automaticamente. Não aplicamos snapshots ao app antigo. A migração real precisa de backup local prévio, revisão de versões, regras de combinação, tratamento de múltiplas contas no mesmo aparelho e conferência do identificador/assinatura do APK. Não recomendar desinstalação.

O segredo no mesmo banco não protege contra vazamento completo desse banco. Produção exige gestão de segredos separada, controles de acesso, retenção, exportação/exclusão de conta, proteção de menores e revisão de privacidade. Não há assinatura ativa, cobrança, tarefa de renovação ou rota premium de revisão inteligente neste protótipo.

## Publicação

Nenhuma configuração do Cloudflare, credencial, permissão, branch main ou publicacao/exataslab foi modificada por este protótipo. Disponibilização a alunos reais e pagamentos dependem de revisão e autorização.
