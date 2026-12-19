# Produção PPGGEO · FFP/UERJ

Painel que lê os currículos Lattes (XML) dos docentes do Programa de Pós-Graduação em Geografia da FFP/UERJ e gera indicadores para a Avaliação Quadrienal CAPES e para o texto qualitativo do Sucupira.

## Como testar

1. Baixe `index.html` e abra no navegador (Chrome, Edge ou Firefox).
2. O painel abre com os 25 docentes do PPGGEO já carregados (arquivo `dados.js`, gerado a partir dos currículos Lattes públicos) e com o Qualis (estrato de Geografia; sem ele, o mais alto entre as outras áreas).
3. Alterações (linha, ingresso, destaques, novos XMLs) ficam salvas só no seu navegador. Nada é enviado a servidor algum.
4. Para voltar aos dados do pacote, limpe os dados do site no navegador.

A versão em uso pela coordenação roda como artefato do Claude, com banco compartilhado entre a equipe.

## Abas

Painel · Quadriênios · Destaques · Regularidade e impacto · Docentes · Produção · Orientações · Projetos · Periódicos · Colaborações. Exportação CSV (separador `;`, UTF-8 com BOM) em todas.

## Regras principais

- Produção unificada pela chave `tipo | título normalizado | ano`: um artigo no Lattes de dois docentes conta uma vez no programa.
- Coautores do programa reconhecidos por ID Lattes, nome completo ou nome de citação (sobrenome + iniciais).
- Classificação: individual, intralinha, entre linhas, com discente (orientando de um dos docentes), coautoria externa.
- Qualis: estrato da área de Geografia; sem estrato em Geografia, o mais alto entre as outras áreas.
- Orientações no total do programa: concluídas no quadriênio, sem coorientação.

## Limitações conhecidas

- Coautoria por nome pode errar com sobrenomes comuns quando não há ID Lattes.
- A busca de impacto regional é por texto: conferir antes de citar.
- "Apresentação de trabalho" entra como produção técnica, como no Lattes.

## Críticas e sugestões

Abra uma *issue* neste repositório descrevendo a aba, o que esperava ver e o que apareceu.

## Código

`src/` tem o código-fonte em partes; `build.sh` junta tudo em `index.html`.
