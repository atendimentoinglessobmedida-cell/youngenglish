# ISM Design System (v1)

Camada visual compartilhada pelos aplicativos ISM. Arquivo único: `public/design-tokens.css`, carregado por último em todas as páginas.

## Princípios
- Não altera conteúdo, lógica, progresso nem dados dos alunos.
- Reversível: remover `design-tokens.css` e a linha `<link>` em cada página volta ao visual anterior.
- Mobile primeiro: alvos de toque de 44 px, menu em uma linha rolável.
- Acessibilidade: foco visível, contraste alto, respeito a `prefers-reduced-motion`.

## Tokens
| Grupo | Tokens |
| --- | --- |
| Marca | `--ism-navy`, `--ism-navy-2`, `--ism-teal`, `--ism-teal-soft`, `--ism-yellow` |
| Superfícies e texto | `--ism-bg`, `--ism-surface`, `--ism-surface-2`, `--ism-line`, `--ism-text`, `--ism-text-soft` |
| Estados | `--ism-success`, `--ism-warning`, `--ism-danger` |
| Tipografia | `--ism-font`, `--ism-fs-xs` a `--ism-fs-xl` |
| Espaço | `--ism-s1` (4 px) a `--ism-s6` (32 px) |
| Forma | `--ism-r-sm`, `--ism-r-md`, `--ism-r-lg`, `--ism-r-pill`, `--ism-shadow-1`, `--ism-shadow-2` |
| Interação | `--ism-tap`, `--ism-focus`, `--ism-ease` |

As variáveis antigas (`--navy`, `--teal`, `--yellow`) continuam funcionando e apontam para os novos tokens.

## Componentes cobertos na v1
Cabeçalho e navegação, botões (`.primary`, `.secondary`), cartões e superfícies, módulos da trilha, etiquetas, formulários e movimento reduzido.

## Como usar em outro app ISM
1. Copie `design-tokens.css` para a pasta pública do app.
2. Adicione `<link rel="stylesheet" href="design-tokens.css">` antes de `</head>`, depois dos demais CSS.
3. Rode a verificação do app e compare capturas de tela antes e depois, em desktop (1280 px) e celular (390 px).
4. Ajuste apenas os seletores que o app realmente usa; não renomeie classes existentes.

## Pendências conhecidas (fora desta camada)
- As trilhas "Elementary" e "Basic" usam a mesma imagem de capa.
- O CSS legado ainda tem cores fixas em vários componentes; migrar para os tokens em etapas.
