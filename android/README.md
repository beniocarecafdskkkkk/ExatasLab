# ExatasLab 4.0 Beta — Android

Este diretório prepara um **APK de testes para Android**, sem modificar a versão web.
A interface usa os mesmos arquivos HTML/JS do ExatasLab 4.0 da branch
`desenvolvimento/exataslab-4-0`, copiados para dentro do APK durante a compilação.

## Como gerar o APK sem Android Studio

1. Acesse o repositório privado no GitHub e abra **Actions**.
2. Procure **ExatasLab 4.0 Beta - APK Android**.
3. O workflow está configurado para executar automaticamente quando houver alterações
   relevantes na branch de desenvolvimento. O botão **Run workflow** do GitHub
   pode não aparecer porque o arquivo ainda não está na branch padrão (`main`).
   Não é necessário alterar a `main` para disparar o fluxo configurado por `push`.
4. Abra uma execução **concluída com sucesso** e baixe o artefato
   **ExatasLab-4.0-Beta-APK**. Descompacte o ZIP e encontre `app-debug.apk`.
5. Envie o APK aos testadores de confiança. O Android poderá solicitar autorização
   para instalar aplicativos dessa origem. Oriente cada pessoa a conferir a procedência.

**Importante:** este é um APK *debug*, assinado com uma chave de desenvolvimento
gerada pelo ambiente de compilação. Não é uma versão de produção nem deve ser
publicado na Play Store. Uma nova execução do workflow pode usar uma chave
diferente, impedindo a atualização por cima do APK anterior. Para versões
atualizáveis e distribuição ampla, configurar uma chave de assinatura estável
protegida por segredos do GitHub, com política de armazenamento/recuperação.

## O que funciona nesta primeira etapa

- Site empacotado dentro do aplicativo, sem exigir hospedagem externa.
- JavaScript e armazenamento local do WebView.
- Links externos abertos no navegador do celular.
- Importação de backups pelo seletor de arquivos Android.
- Exportação de backups JSON pelo seletor nativo de destino.
- Conteúdo matemático e fontes externas podem precisar de internet.

## Limitações e cuidados

- O histórico do site instalado no navegador **não migra automaticamente** para o APK.
  Use exportação/importação de backup, depois de testar esse fluxo em um aparelho.
- O APK tem armazenamento próprio; **desinstalar o aplicativo pode apagar o progresso**.
  Faça backups antes de desinstalar, trocar de aparelho ou reinstalar.
- A PWA registra um service worker na web, mas essa etapa é desativada somente na
  cópia empacotada para Android. O WebViewAssetLoader entrega os arquivos internos.
- Os serviços externos de KaTeX e fontes ainda precisam de testes em redes móveis.
- O APK de teste pode incluir o módulo visual de contas, porém a autenticação e a sincronização permanecem **desativadas** para a origem local `appassets.androidplatform.net`. O backup JSON local continua disponível. Não há pagamentos ou duelos online nesta versão.
- O app não está pronto para distribuição pública irrestrita: validar desempenho,
  fluxo de backups, acessibilidade, comportamento offline e segurança em aparelhos reais.
- O código Java usa uma interface JavaScript restrita à função de salvar backups.
  Não adicionar páginas externas dentro do WebView sem revisar a segurança dessa ponte.

## Compilação local opcional

Requer JDK 17, Android SDK 35 e Gradle 8.9. Prepare os assets com os mesmos passos
do workflow e execute `gradle -p android :app:assembleDebug`.

## Próximas etapas

1. Testar instalação, navegação, respostas, XP, revisões e backups no Android.
2. Implementar sequência de estudos e histórico de XP diário **sem mudar**
   `exataslab-study-v3` nem apagar o progresso anterior.
3. Ajustar ícone Android, identidade visual e tela de abertura.
4. Configurar assinatura de APK estável e distribuição beta controlada.
