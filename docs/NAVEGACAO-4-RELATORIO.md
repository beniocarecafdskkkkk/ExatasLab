# ExatasLab 4.0 — Navegação unificada, revisão 2

Data: 28/10/2026. Branch: `desenvolvimento/exataslab-4-0`.

## Problema corrigido

A interface anterior juntava dezenas de botões em uma barra lateral, porque cada módulo acrescentava seu próprio menu. A primeira versão da simplificação criava atalhos ambíguos: Speedrun e Desafio Infinito abriam a mesma tela sem selecionar o modo.

## Alterações publicadas

- Apenas seis destinos principais no menu: **Início, Matemática, Física, Desafios, Biblioteca, Meu progresso**.
- Aulas de Matemática e Física agrupadas por níveis **Iniciante, Intermediário, Avançado**, com seleção compacta. Módulos complementares são exibidos em sua respectiva disciplina.
- **Speedrun** e **Desafio Infinito** agora possuem atalhos distintos que selecionam o modo correto.
- Desafios reúne também simulados, prática e gráficos.
- Biblioteca reúne leituras curtas e jornadas literárias; Meu progresso reúne evolução, desempenho e backups, erros das trilhas e revisão complementar.
- Página inicial mais simples com próximos passos e indicadores de progresso; busca também procura nos textos, fórmulas e exemplos das trilhas antigas.
- Os menus legados deixam de ser montados e apagados repetidamente na renderização da navegação.
- Sair de uma partida cronometrada por um destino da nova navegação interrompe a sessão/timer, sem registrar partida incompleta.
- O cache da PWA passou a usar a versão `exataslab-pwa-v8-nav-unificada` e preferência pela rede para HTML/JS, para facilitar atualização via Git.

## Compatibilidade

Sem migração de dados ou mudança de identificadores. Não foram reordenadas nem alteradas as 325 questões originais; o armazenamento `exataslab-study-v3` permanece. A branch `main` não foi modificada por esta rodada.

## Validação

- Sintaxe de `navegacao-4.js` aprovada por `node --check`.
- Teste em Chromium (harness com HTML da aplicação e módulos JS injetados na ordem original) nos tamanhos **1280, 768, 375 e 320 px**.
- Seis opções na navegação; acesso por níveis de Matemática/Física e abertura de aulas complementares; realce de disciplina; Speedrun com 5 respostas corretas; Desafio Infinito; abandono seguro de partida; Biblioteca e Meu progresso; busca; histórico preservado; sem erro JS ou rolagem horizontal nos tamanhos testados.
- Suítes unitárias existentes de desafios/integração e currículo complementar passaram.

## Limites dos testes

O navegador automatizado bloqueia acessos HTTP de rede por política deste ambiente. Os testes visuais foram executados com `page.set_content`, scripts carregados localmente e simulação de armazenamento, não por uma instalação PWA real. **Não foi feita validação da atualização em um Brave já instalado com service worker antigo ou dados reais.** Não considerar testado o funcionamento completo offline do KaTeX ou todos os fluxos de importação de backups.

## Atualizar pelo Git no Pop!_OS

Na pasta clonada, com o servidor parado:

```bash
cd "$HOME/Downloads/ExatasLab-main/ExatasLab-4~"
git pull
python3 -m http.server 8767
```

Abrir http://localhost:8767 e, se necessário, recarregar com Ctrl+Shift+R. Não limpar os dados do site. Portas diferentes (`8765` e `8767`) têm armazenamentos locais separados.
