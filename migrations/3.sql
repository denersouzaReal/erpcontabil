
CREATE TABLE obrigacoes_clientes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  obrigacao_id INTEGER NOT NULL,
  cliente_id INTEGER NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_obrigacoes_clientes_obrigacao ON obrigacoes_clientes(obrigacao_id);
CREATE INDEX idx_obrigacoes_clientes_cliente ON obrigacoes_clientes(cliente_id);

ALTER TABLE obrigacoes ADD COLUMN periodo_tipo TEXT;
ALTER TABLE obrigacoes ADD COLUMN periodo_dia_inicial INTEGER;
ALTER TABLE obrigacoes ADD COLUMN periodo_dia_final INTEGER;
ALTER TABLE obrigacoes ADD COLUMN periodo_mes_inicial INTEGER;
ALTER TABLE obrigacoes ADD COLUMN periodo_mes_final INTEGER;
