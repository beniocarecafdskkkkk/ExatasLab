# ExatasLab

Plataforma gratuita de estudo de **Matemática e Física**, em português brasileiro, construída com HTML, CSS e JavaScript. A PWA pode ser instalada no Brave.

## Conteúdo atual

- **13 trilhas** (7 de Matemática e 6 de Física), com **325 questões** de múltipla escolha, explicações e revisão de erros.
- **Biblioteca do Conhecimento:** seis leituras históricas autorais, de dificuldade progressiva, sobre zero, Euclides, al-Khwarizmi, Faraday, Newton/Leibniz e Emmy Noether.
- **34 perguntas de compreensão disponíveis**: cada leitura propõe de 3 a 9 perguntas, com quantidade adaptável conforme as respostas anteriores. Erros destacam e rolam automaticamente até o trecho do texto que contém a resposta. Após três tentativas, a resposta e a explicação ficam disponíveis no trecho.
- **Minha Evolução:** histórico diário das respostas e leituras, gráfico de 14 dias, comparação de semanas, recordes pessoais e sete títulos discretos (Iniciante a Erudito).
- Histórico local e exportação/importação de **backup JSON**; mantém a compatibilidade com backups anteriores à biblioteca.

## Como executar no Pop!_OS

1. Baixe o repositório em **Code → Download ZIP** e extraia os arquivos.
2. Abra o terminal na pasta com `index.html`, `reading-evolution.js`, `manifest.webmanifest` e `sw.js`.
3. Inicie: `python3 -m http.server 8765`
4. Acesse `http://localhost:8765` pelo Brave. Se for uma atualização, recarregue com `Ctrl + Shift + R`.

O progresso da PWA já instalada em `localhost:8765` fica associado a esse endereço. **Não apague os dados do site**; exporte um backup antes de qualquer reinstalação.

## Organização técnica

- `index.html` — SPA, banco de 325 questões, trilhas e desempenho antigo.
- `reading-evolution.js` — leituras, perguntas, retorno ao trecho, títulos e gráficos.
- `manifest.webmanifest`, `sw.js`, `icons/icon.svg` — instalação da PWA e cache offline dos arquivos essenciais.
- `docs/` — relatórios e documentação de auditoria.

## Limitações conhecidas

O histórico diário começa quando esta funcionalidade passa a ser usada: respostas anteriores não recebem datas inventadas. Os títulos são indicadores pedagógicos de progresso, não certificados. Na versão publicada, o armazenamento permanece local ao navegador. Na branch experimental de contas, existe um cliente opcional e uma API de progresso em preparação, **sem implantação nem sincronização ativa para alunos**.

A PWA mantém os arquivos próprios em cache, incluindo a nova biblioteca, mas **a renderização KaTeX ainda utiliza CDN** e pode não funcionar integralmente sem rede. Para acesso ao aplicativo por um endereço público, será necessária uma hospedagem HTTPS.

## Histórias e fontes

Cada leitura inclui links para fontes históricas; entre as referências estão [MacTutor History of Mathematics](https://mathshistory.st-andrews.ac.uk/) e a [Royal Institution](https://www.rigb.org/).

As leituras e perguntas são autorais. Esta biblioteca não reproduz provas de vestibulares nem de olimpíadas.
