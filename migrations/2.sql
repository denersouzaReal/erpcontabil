
CREATE TABLE notificacoes_tarefas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tarefa_id INTEGER NOT NULL,
  meio_google_agenda BOOLEAN DEFAULT 0,
  meio_email BOOLEAN DEFAULT 0,
  meio_whatsapp BOOLEAN DEFAULT 0,
  periodicidade TEXT,
  dias_antes_prazo INTEGER,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_notificacoes_tarefa ON notificacoes_tarefas(tarefa_id);
