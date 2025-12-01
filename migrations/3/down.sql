
ALTER TABLE obrigacoes DROP COLUMN periodo_mes_final;
ALTER TABLE obrigacoes DROP COLUMN periodo_mes_inicial;
ALTER TABLE obrigacoes DROP COLUMN periodo_dia_final;
ALTER TABLE obrigacoes DROP COLUMN periodo_dia_inicial;
ALTER TABLE obrigacoes DROP COLUMN periodo_tipo;

DROP INDEX idx_obrigacoes_clientes_cliente;
DROP INDEX idx_obrigacoes_clientes_obrigacao;
DROP TABLE obrigacoes_clientes;
