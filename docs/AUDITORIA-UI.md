# Auditoria de interface - ISM Young English (15/12/2026)

Rodada com `python3 scripts/audit-ui.py` (Chrome + Playwright, viewport 390 x 844, 12 páginas e 6 abas da página inicial). Requer `pip install playwright` e Chrome instalado (ajuste o caminho em `executable_path`).

| Verificação | Resultado |
| --- | --- |
| Rolagem horizontal no celular | Nenhuma |
| Um `h1` por página | Ok |
| Imagens sem `alt` | 0 |
| Botões e links sem nome acessível | 0 |
| Campos sem rótulo | 0 |
| IDs duplicados | 0 |
| Idioma da página (`lang`) | `pt-BR` em todas |
| Alvos de toque menores que 40 px | Links do rodapé e "Voltar ao aprendizado" (cerca de 19 a 25 px): corrigidos em `design-tokens.css` |

Itens que ficam fora do escopo desta camada: links no meio de parágrafos (comportamento normal), checkboxes de 20 px dentro de `label` (a área de toque é o rótulo inteiro) e a imagem de capa repetida em Elementary e Basic.
