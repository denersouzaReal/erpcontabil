import { Hono } from "hono";
import { cors } from "hono/cors";

type Env = {
  DB: D1Database;
};

const app = new Hono<{ Bindings: Env }>();

app.use("*", cors());

// Dashboard stats
app.get("/api/dashboard/stats", async (c) => {
  const hoje = new Date().toISOString().split('T')[0];
  
  const obrigacoesDia = await c.env.DB.prepare(
    "SELECT COUNT(*) as count FROM obrigacoes WHERE vencimento = ?"
  ).bind(hoje).first();

  const tarefasPendentes = await c.env.DB.prepare(
    "SELECT COUNT(*) as count FROM tarefas WHERE status != 'concluido'"
  ).first();

  const compromissosHoje = await c.env.DB.prepare(
    "SELECT COUNT(*) as count FROM compromissos WHERE DATE(data_hora) = ?"
  ).bind(hoje).first();

  const clientesPendencias = await c.env.DB.prepare(
    "SELECT COUNT(DISTINCT cliente_id) as count FROM obrigacoes WHERE status = 'pendente'"
  ).first();

  return c.json({
    obrigacoesDia: obrigacoesDia?.count || 0,
    tarefasPendentes: tarefasPendentes?.count || 0,
    compromissosHoje: compromissosHoje?.count || 0,
    clientesPendencias: clientesPendencias?.count || 0
  });
});

// Tarefas por mês (últimos 6 meses)
app.get("/api/dashboard/tarefas-mes", async (c) => {
  const { results } = await c.env.DB.prepare(`
    SELECT 
      strftime('%Y-%m', created_at) as mes,
      COUNT(*) as total,
      SUM(CASE WHEN status = 'concluido' THEN 1 ELSE 0 END) as concluidas
    FROM tarefas
    WHERE created_at >= date('now', '-6 months')
    GROUP BY mes
    ORDER BY mes
  `).all();

  return c.json(results);
});

// Obrigações por vencimento
app.get("/api/dashboard/obrigacoes-vencimento", async (c) => {
  const { results } = await c.env.DB.prepare(`
    SELECT 
      DATE(vencimento) as data,
      COUNT(*) as total
    FROM obrigacoes
    WHERE vencimento >= date('now')
    GROUP BY data
    ORDER BY data
    LIMIT 30
  `).all();

  return c.json(results);
});

// Últimas atividades
app.get("/api/dashboard/atividades", async (c) => {
  const { results } = await c.env.DB.prepare(`
    SELECT 
      t.titulo,
      t.responsavel,
      t.updated_at,
      c.nome_empresarial as cliente
    FROM tarefas t
    LEFT JOIN clientes c ON t.cliente_id = c.id
    ORDER BY t.updated_at DESC
    LIMIT 5
  `).all();

  return c.json(results);
});

// Próximos vencimentos
app.get("/api/dashboard/proximos-vencimentos", async (c) => {
  const { results } = await c.env.DB.prepare(`
    SELECT 
      o.tipo,
      o.vencimento,
      o.responsavel,
      c.nome_empresarial as cliente
    FROM obrigacoes o
    LEFT JOIN clientes c ON o.cliente_id = c.id
    WHERE o.vencimento >= date('now')
    ORDER BY o.vencimento
    LIMIT 5
  `).all();

  return c.json(results);
});

// CRUD Clientes
app.get("/api/clientes", async (c) => {
  const { results } = await c.env.DB.prepare(
    "SELECT * FROM clientes ORDER BY nome_empresarial"
  ).all();
  return c.json(results);
});

app.get("/api/clientes/:id", async (c) => {
  const id = c.req.param("id");
  const cliente = await c.env.DB.prepare(
    "SELECT * FROM clientes WHERE id = ?"
  ).bind(id).first();
  
  if (!cliente) {
    return c.json({ error: "Cliente não encontrado" }, 404);
  }
  
  return c.json(cliente);
});

app.post("/api/clientes", async (c) => {
  const data = await c.req.json();
  
  const result = await c.env.DB.prepare(`
    INSERT INTO clientes (
      nome_empresarial, cnpj_cpf, regime_tributario, email, telefone,
      endereco_completo, responsavel_interno, responsavel_contabil
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).bind(
    data.nome_empresarial,
    data.cnpj_cpf,
    data.regime_tributario,
    data.email,
    data.telefone,
    data.endereco_completo,
    data.responsavel_interno,
    data.responsavel_contabil
  ).run();

  return c.json({ id: result.meta.last_row_id }, 201);
});

app.put("/api/clientes/:id", async (c) => {
  const id = c.req.param("id");
  const data = await c.req.json();
  
  await c.env.DB.prepare(`
    UPDATE clientes SET
      nome_empresarial = ?, cnpj_cpf = ?, regime_tributario = ?,
      email = ?, telefone = ?, endereco_completo = ?,
      responsavel_interno = ?, responsavel_contabil = ?,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).bind(
    data.nome_empresarial,
    data.cnpj_cpf,
    data.regime_tributario,
    data.email,
    data.telefone,
    data.endereco_completo,
    data.responsavel_interno,
    data.responsavel_contabil,
    id
  ).run();

  return c.json({ success: true });
});

app.delete("/api/clientes/:id", async (c) => {
  const id = c.req.param("id");
  await c.env.DB.prepare("DELETE FROM clientes WHERE id = ?").bind(id).run();
  return c.json({ success: true });
});

// CRUD Tarefas
app.get("/api/tarefas", async (c) => {
  const { results } = await c.env.DB.prepare(`
    SELECT t.*, c.nome_empresarial as cliente_nome
    FROM tarefas t
    LEFT JOIN clientes c ON t.cliente_id = c.id
    ORDER BY t.created_at DESC
  `).all();
  return c.json(results);
});

app.post("/api/tarefas", async (c) => {
  const data = await c.req.json();
  
  const result = await c.env.DB.prepare(`
    INSERT INTO tarefas (titulo, descricao, cliente_id, responsavel, prazo, status, prioridade)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).bind(
    data.titulo,
    data.descricao || null,
    data.cliente_id || null,
    data.responsavel,
    data.prazo || null,
    data.status || 'a_fazer',
    data.prioridade || 'normal'
  ).run();

  const tarefaId = result.meta.last_row_id;

  // Salvar configurações de notificação se fornecidas
  if (data.notificacoes) {
    await c.env.DB.prepare(`
      INSERT INTO notificacoes_tarefas (
        tarefa_id, meio_google_agenda, meio_email, meio_whatsapp,
        periodicidade, dias_antes_prazo
      ) VALUES (?, ?, ?, ?, ?, ?)
    `).bind(
      tarefaId,
      data.notificacoes.meio_google_agenda ? 1 : 0,
      data.notificacoes.meio_email ? 1 : 0,
      data.notificacoes.meio_whatsapp ? 1 : 0,
      data.notificacoes.periodicidade || null,
      data.notificacoes.dias_antes_prazo || null
    ).run();
  }

  return c.json({ id: tarefaId }, 201);
});

app.put("/api/tarefas/:id", async (c) => {
  const id = c.req.param("id");
  const data = await c.req.json();
  
  await c.env.DB.prepare(`
    UPDATE tarefas SET
      titulo = ?, descricao = ?, cliente_id = ?, responsavel = ?,
      prazo = ?, status = ?, prioridade = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).bind(
    data.titulo,
    data.descricao,
    data.cliente_id,
    data.responsavel,
    data.prazo,
    data.status,
    data.prioridade,
    id
  ).run();

  return c.json({ success: true });
});

app.delete("/api/tarefas/:id", async (c) => {
  const id = c.req.param("id");
  await c.env.DB.prepare("DELETE FROM tarefas WHERE id = ?").bind(id).run();
  return c.json({ success: true });
});

// CRUD Obrigações
app.get("/api/obrigacoes", async (c) => {
  const { results } = await c.env.DB.prepare(`
    SELECT o.*, c.nome_empresarial as cliente_nome
    FROM obrigacoes o
    LEFT JOIN clientes c ON o.cliente_id = c.id
    ORDER BY o.vencimento
  `).all();
  return c.json(results);
});

app.get("/api/obrigacoes/por-cliente", async (c) => {
  const clientes = await c.env.DB.prepare(`
    SELECT id, nome_empresarial FROM clientes ORDER BY nome_empresarial
  `).all();

  const clientesComObrigacoes = await Promise.all(
    clientes.results.map(async (cliente: any) => {
      const obrigacoes = await c.env.DB.prepare(`
        SELECT o.* 
        FROM obrigacoes o
        WHERE o.cliente_id = ?
        ORDER BY o.vencimento
      `).bind(cliente.id).all();

      const obrigacoesMultiplas = await c.env.DB.prepare(`
        SELECT o.*, oc.id as relacao_id
        FROM obrigacoes o
        INNER JOIN obrigacoes_clientes oc ON o.id = oc.obrigacao_id
        WHERE oc.cliente_id = ?
        ORDER BY o.vencimento
      `).bind(cliente.id).all();

      return {
        ...cliente,
        obrigacoes: [...obrigacoes.results, ...obrigacoesMultiplas.results]
      };
    })
  );

  return c.json(clientesComObrigacoes);
});

app.post("/api/obrigacoes", async (c) => {
  const data = await c.req.json();
  
  const result = await c.env.DB.prepare(`
    INSERT INTO obrigacoes (
      cliente_id, tipo, competencia, responsavel, vencimento, status,
      periodo_tipo, periodo_dia_inicial, periodo_dia_final, 
      periodo_mes_inicial, periodo_mes_final
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).bind(
    data.cliente_id || null,
    data.tipo,
    data.competencia,
    data.responsavel || null,
    data.vencimento,
    data.status || 'pendente',
    data.periodo_tipo || null,
    data.periodo_dia_inicial || null,
    data.periodo_dia_final || null,
    data.periodo_mes_inicial || null,
    data.periodo_mes_final || null
  ).run();

  const obrigacaoId = result.meta.last_row_id;

  // Se foram selecionados múltiplos clientes
  if (data.clientes_ids && Array.isArray(data.clientes_ids)) {
    for (const clienteId of data.clientes_ids) {
      await c.env.DB.prepare(`
        INSERT INTO obrigacoes_clientes (obrigacao_id, cliente_id)
        VALUES (?, ?)
      `).bind(obrigacaoId, clienteId).run();
    }
  }

  return c.json({ id: obrigacaoId }, 201);
});

app.put("/api/obrigacoes/:id", async (c) => {
  const id = c.req.param("id");
  const data = await c.req.json();
  
  await c.env.DB.prepare(`
    UPDATE obrigacoes SET
      cliente_id = ?, tipo = ?, competencia = ?, responsavel = ?,
      vencimento = ?, status = ?,
      periodo_tipo = ?, periodo_dia_inicial = ?, periodo_dia_final = ?,
      periodo_mes_inicial = ?, periodo_mes_final = ?,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).bind(
    data.cliente_id,
    data.tipo,
    data.competencia,
    data.responsavel,
    data.vencimento,
    data.status,
    data.periodo_tipo || null,
    data.periodo_dia_inicial || null,
    data.periodo_dia_final || null,
    data.periodo_mes_inicial || null,
    data.periodo_mes_final || null,
    id
  ).run();

  // Atualizar clientes relacionados se fornecidos
  if (data.clientes_ids && Array.isArray(data.clientes_ids)) {
    await c.env.DB.prepare(`DELETE FROM obrigacoes_clientes WHERE obrigacao_id = ?`).bind(id).run();
    
    for (const clienteId of data.clientes_ids) {
      await c.env.DB.prepare(`
        INSERT INTO obrigacoes_clientes (obrigacao_id, cliente_id)
        VALUES (?, ?)
      `).bind(id, clienteId).run();
    }
  }

  return c.json({ success: true });
});

app.delete("/api/obrigacoes/:id", async (c) => {
  const id = c.req.param("id");
  await c.env.DB.prepare("DELETE FROM obrigacoes_clientes WHERE obrigacao_id = ?").bind(id).run();
  await c.env.DB.prepare("DELETE FROM obrigacoes WHERE id = ?").bind(id).run();
  return c.json({ success: true });
});

// CRUD Tipos de Obrigações
app.get("/api/tipos-obrigacoes", async (c) => {
  const { results } = await c.env.DB.prepare("SELECT * FROM tipos_obrigacoes ORDER BY nome").all();
  return c.json(results);
});

app.post("/api/tipos-obrigacoes", async (c) => {
  const data = await c.req.json();
  const result = await c.env.DB.prepare("INSERT INTO tipos_obrigacoes (nome) VALUES (?)").bind(data.nome).run();
  return c.json({ id: result.meta.last_row_id }, 201);
});

app.delete("/api/tipos-obrigacoes/:id", async (c) => {
  const id = c.req.param("id");
  await c.env.DB.prepare("DELETE FROM tipos_obrigacoes WHERE id = ?").bind(id).run();
  return c.json({ success: true });
});

// CRUD Usuários
app.get("/api/usuarios", async (c) => {
  const { results } = await c.env.DB.prepare("SELECT id, nome, email, ativo FROM usuarios ORDER BY nome").all();
  return c.json(results);
});

app.post("/api/usuarios", async (c) => {
  const data = await c.req.json();
  const result = await c.env.DB.prepare(`
    INSERT INTO usuarios (nome, email, ativo)
    VALUES (?, ?, ?)
  `).bind(data.nome, data.email, data.ativo !== false ? 1 : 0).run();
  return c.json({ id: result.meta.last_row_id }, 201);
});

app.put("/api/usuarios/:id", async (c) => {
  const id = c.req.param("id");
  const data = await c.req.json();
  await c.env.DB.prepare(`
    UPDATE usuarios SET nome = ?, email = ?, ativo = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).bind(data.nome, data.email, data.ativo ? 1 : 0, id).run();
  return c.json({ success: true });
});

app.delete("/api/usuarios/:id", async (c) => {
  const id = c.req.param("id");
  await c.env.DB.prepare("DELETE FROM usuarios WHERE id = ?").bind(id).run();
  return c.json({ success: true });
});

// Endpoint para agenda unificada (eventos, tarefas e obrigações)
app.get("/api/agenda/items", async (c) => {
  // Buscar eventos (compromissos)
  const eventos = await c.env.DB.prepare(`
    SELECT 
      'evento' as tipo,
      comp.id,
      comp.titulo,
      comp.data_hora as data,
      comp.descricao,
      comp.participantes,
      c.nome_empresarial as cliente_nome
    FROM compromissos comp
    LEFT JOIN clientes c ON comp.cliente_id = c.id
  `).all();

  // Buscar tarefas
  const tarefas = await c.env.DB.prepare(`
    SELECT 
      'tarefa' as tipo,
      t.id,
      t.titulo,
      t.prazo as data,
      t.descricao,
      t.responsavel,
      t.status,
      t.prioridade,
      c.nome_empresarial as cliente_nome
    FROM tarefas t
    LEFT JOIN clientes c ON t.cliente_id = c.id
    WHERE t.prazo IS NOT NULL
  `).all();

  // Buscar obrigações
  const obrigacoes = await c.env.DB.prepare(`
    SELECT 
      'obrigacao' as tipo,
      o.id,
      o.tipo as titulo,
      o.vencimento as data,
      o.competencia as descricao,
      o.responsavel,
      o.status,
      c.nome_empresarial as cliente_nome
    FROM obrigacoes o
    LEFT JOIN clientes c ON o.cliente_id = c.id
  `).all();

  const allItems = [
    ...eventos.results,
    ...tarefas.results,
    ...obrigacoes.results
  ];

  return c.json(allItems);
});

// CRUD Compromissos
app.get("/api/compromissos", async (c) => {
  const { results } = await c.env.DB.prepare(`
    SELECT comp.*, c.nome_empresarial as cliente_nome
    FROM compromissos comp
    LEFT JOIN clientes c ON comp.cliente_id = c.id
    ORDER BY comp.data_hora
  `).all();
  return c.json(results);
});

app.get("/api/compromissos/:id", async (c) => {
  const id = c.req.param("id");
  const compromisso = await c.env.DB.prepare(
    "SELECT * FROM compromissos WHERE id = ?"
  ).bind(id).first();
  
  if (!compromisso) {
    return c.json({ error: "Compromisso não encontrado" }, 404);
  }
  
  return c.json(compromisso);
});

app.post("/api/compromissos", async (c) => {
  const data = await c.req.json();
  
  const result = await c.env.DB.prepare(`
    INSERT INTO compromissos (titulo, cliente_id, participantes, data_hora, descricao)
    VALUES (?, ?, ?, ?, ?)
  `).bind(
    data.titulo,
    data.cliente_id || null,
    data.participantes || null,
    data.data_hora,
    data.descricao || null
  ).run();

  return c.json({ id: result.meta.last_row_id }, 201);
});

app.put("/api/compromissos/:id", async (c) => {
  const id = c.req.param("id");
  const data = await c.req.json();
  
  await c.env.DB.prepare(`
    UPDATE compromissos SET
      titulo = ?, cliente_id = ?, participantes = ?,
      data_hora = ?, descricao = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).bind(
    data.titulo,
    data.cliente_id,
    data.participantes,
    data.data_hora,
    data.descricao,
    id
  ).run();

  return c.json({ success: true });
});

app.delete("/api/compromissos/:id", async (c) => {
  const id = c.req.param("id");
  await c.env.DB.prepare("DELETE FROM compromissos WHERE id = ?").bind(id).run();
  return c.json({ success: true });
});

export default app;
