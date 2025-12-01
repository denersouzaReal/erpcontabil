
CREATE TABLE clientes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome_empresarial TEXT NOT NULL,
  cnpj_cpf TEXT NOT NULL UNIQUE,
  regime_tributario TEXT,
  email TEXT,
  telefone TEXT,
  endereco_completo TEXT,
  responsavel_interno TEXT,
  responsavel_contabil TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE obrigacoes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  cliente_id INTEGER NOT NULL,
  tipo TEXT NOT NULL,
  competencia TEXT NOT NULL,
  responsavel TEXT,
  vencimento DATE NOT NULL,
  status TEXT DEFAULT 'pendente',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE tarefas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  cliente_id INTEGER,
  titulo TEXT NOT NULL,
  descricao TEXT,
  responsavel TEXT NOT NULL,
  prazo DATE,
  status TEXT DEFAULT 'a_fazer',
  prioridade TEXT DEFAULT 'normal',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE compromissos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  titulo TEXT NOT NULL,
  cliente_id INTEGER,
  participantes TEXT,
  data_hora DATETIME NOT NULL,
  descricao TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE documentos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  cliente_id INTEGER NOT NULL,
  nome TEXT NOT NULL,
  tipo TEXT,
  url TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_obrigacoes_cliente ON obrigacoes(cliente_id);
CREATE INDEX idx_obrigacoes_vencimento ON obrigacoes(vencimento);
CREATE INDEX idx_tarefas_cliente ON tarefas(cliente_id);
CREATE INDEX idx_tarefas_status ON tarefas(status);
CREATE INDEX idx_compromissos_cliente ON compromissos(cliente_id);
CREATE INDEX idx_compromissos_data ON compromissos(data_hora);
CREATE INDEX idx_documentos_cliente ON documentos(cliente_id);
