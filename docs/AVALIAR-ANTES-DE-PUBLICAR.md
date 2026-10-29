# ExatasLab 4.0.1 — protocolo de vistoria da DEMO

**Situação:** DEMO experimental, não aprovada. Este documento não concede autorização de publicação.

## O que já está automatizado

O workflow `demo-review.yml` executa:
- Compilação da pasta `dist/`, conferindo a integridade do APK legado.
- Sintaxe dos arquivos JS, Bash e Python.
- Testes de contrato de exportação/validação de backup com **dados fictícios**.
- Testes de HTTP local e porta ocupada.
- Geração de `VERSION.json` com SHA completo e `SHA256SUMS.txt`.

Isso **não comprova** que todos os botões, cálculos, XP, estilos, acessibilidade, Android e offline funcionam. Esses pontos exigem vistoria adicional.

## Como testar no Pop!_OS

1. Acesse [o workflow de demos](https://github.com/beniocarecafdskkkkk/ExatasLab/actions/workflows/demo-review.yml).
2. Abra o último resultado **Success** na branch `desenvolvimento/exataslab-4-0`.
3. Em Artifacts, baixe `ExatasLab-DEMO-para-aprovar`; extraia tudo.
4. Confira `VERSION.json` e `RELATORIO-DA-VERSAO.txt`. O SHA deve ser igual ao commit da execução.
5. Em um terminal **na pasta extraída**, execute `bash INICIAR-DEMO-LINUX.sh`.
6. O iniciador imprime o endereço real, normalmente `http://127.0.0.1:8765/app/`. Se a porta 8765 estiver ocupada, outra será usada e o endereço mudará.
7. Faça a vistoria e, ao terminar, pressione Ctrl+C no terminal.

**Atenção:** cada origem local (inclusive portas diferentes) guarda o próprio progresso. Use um perfil de testes. Não confunda armazenamento local vazio com exclusão do progresso do site oficial.

### Receber futuras demos automaticamente (opcional)

O receptor baixa **apenas uma execução de sucesso para o SHA atual**. Se a atualização ainda estiver em testes, ele aguarda em vez de entregar pacote antigo.

Instale o GitHub CLI, entre na conta que tem acesso ao repositório privado e execute **dentro da pasta da demo mais recente**:

```bash
sudo apt update && sudo apt install gh
gh auth login
bash RECEBER-DEMO-LINUX.sh --instalar
```

Ele verifica novas demos aproximadamente a cada 30 minutos, guardando-as em `~/Downloads/ExatasLab-Demos/`. Não instala APK, não abre automaticamente a demo e não publica.

Para uma verificação imediata: `bash RECEBER-DEMO-LINUX.sh --buscar`. Para parar: `bash RECEBER-DEMO-LINUX.sh --desativar`.

Se você instalou o receptor antigo, execute novamente `--instalar` com o script **desta** versão para substituir a versão anterior.

## Roteiro de vistoria humana

- [ ] Página inicial, botões, menus e busca funcionam no desktop e no celular.
- [ ] Questões corretas e incorretas exibem explicações adequadas.
- [ ] Navegação entre Matemática, Física, revisões, gráficos e leituras funciona.
- [ ] XP, progresso e histórico persistem ao recarregar a página.
- [ ] Exportação cria JSON válido contendo os dados esperados.
- [ ] Importação do JSON funciona **somente em perfil limpo de teste**, após exportação de segurança.
- [ ] Arquivo de backup inválido é rejeitado sem perda dos dados de teste.
- [ ] Navegação por teclado, contraste, zoom e leitor de tela foram examinados.
- [ ] Teste offline foi feito e limitações foram registradas (KaTeX externo).
- [ ] APK Android foi testado separadamente; **o APK incluído não é uma release 4.0.1**.
- [ ] Relatório e identificação do commit conferem com a demo testada.

Se algum item falhar, registre passos para reproduzir, resultado esperado, resultado observado e, se possível, uma captura.

## Quem aprova?

- **Proprietário do ExatasLab:** responsável exclusivo pela vistoria e aprovação.
- **Desenvolvimento:** `desenvolvimento/exataslab-4-0`.
- **Publicação:** `publicacao/exataslab`.
- **Branch estável:** `main` (preservada).

Aprovar a **qualidade da demo** e autorizar uma **publicação** são decisões separadas. Não suponha que um teste verde autoriza deploy ou reativação dos builds.

## Cloudflare — bloqueio temporário

**Manter Disable builds ativado** até autorização explícita em outra etapa. A branch de produção pretendida é `publicacao/exataslab`. Mesmo assim, o controle não equivale a proteção técnica obrigatória de PR: regras de branch podem não ser aplicadas neste repositório privado, e deploy manual pelo Wrangler ou painel continua sendo um caminho potencial. Evite utilizar credenciais de produção fora de um procedimento revisado.

Somente após vistoria e autorização explícita da versão identificada por SHA é que se poderá propor um PR de `desenvolvimento/exataslab-4-0` para `publicacao/exataslab`. **Não fazer merge nem publicar automaticamente.** Se o usuário rejeitar, corrigir na branch de desenvolvimento e entregar outra demo.

## Dados e riscos

Nunca desinstale um APK de uso real nem importe um backup sobre progresso valioso sem exportar cópia primeiro. O APK atual tem assinatura de debug e atualizações Android não são tratadas por esta demo.

Este roteiro é um auxílio à revisão, não uma certificação de segurança ou precisão pedagógica.
