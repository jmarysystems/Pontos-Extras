# Pontos Extras

Campanhas de pontos extras por período, com o estoque de cada loja por produto.

- **Dashboard** — resumo por mês e por ponto extra (itens, estoque, status)
- **Pontos Extras** — criar, editar, excluir e abrir cada ponto extra
- **Detalhe** — produtos em uma linha com o estoque das 4 lojas, adicionar item,
  importar lista (SKU + colunas das lojas) e excluir

Tabelas `pontos_extras` e `pontos_extras_itens` (estoques em jsonb por loja).
Permissões pelo módulo **pontos_extras** do Controle de Acesso.
Códigos no formato `PONTO_AAAA_MMM_NNNNN` (ex.: `PONTO_2026_DEZ_00001`),
com a sequência reiniciando a cada mês.
