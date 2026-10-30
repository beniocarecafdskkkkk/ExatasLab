# Teste de Sabedoria — versão experimental

## Regras
- Todas as dificuldades continuam acessíveis.
- 30 questões diferentes da área escolhida (Matemática ou Física), distribuídas entre os módulos do nível escolhido, usando a classificação existente no menu.
- Aprovação: pelo menos 24 acertos (80%). Resoluções somente ao finalizar. Respostas podem ser alteradas antes da entrega.
- 100 XP pela primeira aprovação do nível; mais 300 XP quando todos os módulos do nível estiverem concluídos. Sem bônus repetido nas novas tentativas.
- Conclusão das trilhas: marcar como estudadas e responder todas as questões; conclusão dos complementos: responder todas as questões. Não exige acertar tudo nos módulos. O teste exige 80%.
- O bônus completo também funciona se o estudante passar primeiro e concluir os módulos depois, ao abrir novamente uma página do app.
- Tentativa salva no progresso local, retomável após sair ou recarregar. Uma tentativa ativa por área. Backup preserva tentativas e marcadores de bônus.
- Testes de níveis com menos de 30 questões ficam indisponíveis; nenhum conteúdo é bloqueado.

## Implementação
Novo módulo sabedoria-4.js, integração no HTML, build, cache PWA e lista de recursos do workflow Android. Estado adicional wisdom, sem alterar IDs existentes ou apagar progresso. Acesso: card destacado junto dos módulos de Matemática ou Física, no nível selecionado. Não há item separado no menu principal.

## Verificações
59 testes Node e 3 testes Python aprovados; sintaxe JS e build local aprovados. Novos testes: distribuição entre módulos, unicidade, banco insuficiente, 23/24/30 acertos, bônus único em ambas as ordens de conclusão, backup e IDs inválidos.

## Limitações e riscos
Vistoria em navegador real e Android pendente. O APK incluído permanece legado. Níveis são classificações editoriais de módulos existentes, não validação pedagógica da dificuldade de cada questão; recomenda-se revisão da professora. Progresso e XP locais não são resistentes à manipulação pelo dono do navegador. Não há autenticação ou prova supervisionada. O teste reutiliza o banco de estudo: não são questões inéditas. Os valores de 100/300 XP são uma proposta inicial implementada para avaliação do proprietário.

## Vistoria sugerida
Abrir o card de Teste de Sabedoria dentro de Matemática ou Física; iniciar Iniciante; responder algumas questões, sair e retornar; recarregar e verificar retomada; responder as 30, conferir nota e resoluções. Repetir e confirmar que bônus já recebidos não se repetem. Conferir acesso livre às dificuldades e fazer exportação/importação com progresso de teste.

Nenhuma publicação, alteração de main/publicacao ou envio remoto nesta tarefa. Mudanças locais em desenvolvimento/exataslab-4-0, para avaliação.

## Revisão por área
Progresso e bônus separados por área e nível. Migração do estado anterior para Matemática preserva pagamentos de XP e tentativa ativa. Física começa independente. Teste automatizado valida migração, separação e rejeição de questões de outra área. Cards com troféu, borda dourada e brilho estático. 59 testes JavaScript aprovados nesta revisão, sintaxe e build aprovados. A vistoria visual continua pendente.
