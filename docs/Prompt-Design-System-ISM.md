# Prompt: aplicar o ISM Design System em um app

Cole o texto abaixo no ChatGPT/Codex, trocando `[REPOSITÓRIO]` pelo app (ism-business-english, ism-easy-english, ism-travel-app ou ism-travel-english).

```
Você é desenvolvedor front-end sênior. Trabalhe no repositório [REPOSITÓRIO] da conta atendimentoinglessobmedida-cell.

Objetivo: aplicar a camada visual "ISM Design System v1" (arquivo design-tokens.css e docs/DESIGN-SYSTEM.md do repositório youngenglish, branch design-system-young) sem alterar conteúdo, lógica, progresso, acessos nem dados dos alunos.

Regras obrigatórias:
1. Não recrie o app. Preserve capa, conteúdo, lições, áudios, imagens e progresso.
2. Trabalhe em uma branch nova (design-system-ism). Não faça merge nem publicação na produção; publique só uma prévia e aguarde minha aprovação.
3. Crie um ponto de rollback (tag ou commit) antes de qualquer alteração.
4. Copie design-tokens.css para a pasta pública, carregue-o por último em todas as páginas e ajuste apenas os seletores que este app realmente usa. Não renomeie classes existentes.
5. Navegação: no celular, o menu principal deve ficar em uma única linha rolável; alvos de toque de 44 px; foco visível; respeitar prefers-reduced-motion.
6. Use os kits de UI gratuitos do Figma (Untitled UI, Figma Community) apenas como referência de layout, espaçamento e hierarquia. Não copie imagens, ícones nem ilustrações sem confirmar a licença de uso comercial.
7. Tire capturas de tela antes e depois (desktop 1280 px e celular 390 px) das telas inicial, lista de aulas, uma aula, jogos e acesso/assinatura, e compare.
8. Rode todos os testes e verificações existentes; nenhum teste pode piorar.

Entregue: lista de arquivos alterados, capturas antes/depois, resultado dos testes, riscos encontrados e o link da prévia. Pare e peça aprovação antes de publicar.
```
