
CREATE TABLE tipos_obrigacoes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL UNIQUE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO tipos_obrigacoes (nome) VALUES
  ('FGTS'),
  ('ECD'),
  ('IRPJ'),
  ('CSLL'),
  ('PIS'),
  ('COFINS'),
  ('ICMS'),
  ('ISS'),
  ('DCTF'),
  ('SPED'),
  ('REINF'),
  ('eSocial'),
  ('DIRF'),
  ('RAIS');

CREATE TABLE usuarios (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  senha_hash TEXT,
  ativo BOOLEAN DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
