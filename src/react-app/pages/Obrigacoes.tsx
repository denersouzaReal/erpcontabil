import { useEffect, useState } from 'react';
import Topbar from '../components/Topbar';
import { Plus, FileText, CheckCircle, Edit2, Trash2, ChevronDown, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface Obrigacao {
  id: number;
  cliente_id?: number;
  tipo: string;
  competencia: string;
  responsavel: string;
  vencimento: string;
  status: string;
  periodo_tipo?: string;
  periodo_dia_inicial?: number;
  periodo_dia_final?: number;
  periodo_mes_inicial?: number;
  periodo_mes_final?: number;
}

interface Cliente {
  id: number;
  nome_empresarial: string;
  obrigacoes?: Obrigacao[];
}

interface TipoObrigacao {
  id: number;
  nome: string;
}

interface Usuario {
  id: number;
  nome: string;
  email: string;
  ativo: boolean;
}

export default function Obrigacoes() {
  const [clientesComObrigacoes, setClientesComObrigacoes] = useState<Cliente[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [tiposObrigacao, setTiposObrigacao] = useState<TipoObrigacao[]>([]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [expandedClientes, setExpandedClientes] = useState<Set<number>>(new Set());
  const [showModal, setShowModal] = useState(false);
  const [editingObrigacao, setEditingObrigacao] = useState<Obrigacao | null>(null);
  const [searchCliente, setSearchCliente] = useState('');
  const [formData, setFormData] = useState({
    clientes_ids: [] as number[],
    tipos: [] as string[],
    competencia: '',
    responsavel: '',
    vencimento: '',
    status: 'pendente',
    periodo_tipo: '',
    periodo_dia_inicial: '',
    periodo_dia_final: '',
    periodo_mes_inicial: '',
    periodo_mes_final: '',
  });

  useEffect(() => {
    loadClientesComObrigacoes();
    loadClientes();
    loadTiposObrigacao();
    loadUsuarios();
  }, []);

  const loadClientesComObrigacoes = () => {
    fetch('/api/obrigacoes/por-cliente')
      .then(res => res.json())
      .then(setClientesComObrigacoes);
  };

  const loadClientes = () => {
    fetch('/api/clientes')
      .then(res => res.json())
      .then(setClientes);
  };

  const loadTiposObrigacao = () => {
    fetch('/api/tipos-obrigacoes')
      .then(res => res.json())
      .then(setTiposObrigacao);
  };

  const loadUsuarios = () => {
    fetch('/api/usuarios')
      .then(res => res.json())
      .then(data => setUsuarios(data.filter((u: Usuario) => u.ativo)));
  };

  const toggleCliente = (clienteId: number) => {
    const newExpanded = new Set(expandedClientes);
    if (newExpanded.has(clienteId)) {
      newExpanded.delete(clienteId);
    } else {
      newExpanded.add(clienteId);
    }
    setExpandedClientes(newExpanded);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Criar uma obrigação para cada combinação de cliente e tipo
    for (const clienteId of formData.clientes_ids) {
      for (const tipo of formData.tipos) {
        const payload = {
          cliente_id: clienteId,
          tipo,
          competencia: formData.competencia,
          responsavel: formData.responsavel,
          vencimento: formData.vencimento,
          status: formData.status,
          periodo_tipo: formData.periodo_tipo || null,
          periodo_dia_inicial: formData.periodo_dia_inicial ? parseInt(formData.periodo_dia_inicial) : null,
          periodo_dia_final: formData.periodo_dia_final ? parseInt(formData.periodo_dia_final) : null,
          periodo_mes_inicial: formData.periodo_mes_inicial ? parseInt(formData.periodo_mes_inicial) : null,
          periodo_mes_final: formData.periodo_mes_final ? parseInt(formData.periodo_mes_final) : null,
        };

        if (editingObrigacao) {
          await fetch(`/api/obrigacoes/${editingObrigacao.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });
        } else {
          await fetch('/api/obrigacoes', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });
        }
      }
    }

    closeModal();
    loadClientesComObrigacoes();
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingObrigacao(null);
    setSearchCliente('');
    setFormData({
      clientes_ids: [],
      tipos: [],
      competencia: '',
      responsavel: '',
      vencimento: '',
      status: 'pendente',
      periodo_tipo: '',
      periodo_dia_inicial: '',
      periodo_dia_final: '',
      periodo_mes_inicial: '',
      periodo_mes_final: '',
    });
  };

  const handleEdit = (obrigacao: Obrigacao) => {
    setEditingObrigacao(obrigacao);
    setFormData({
      clientes_ids: obrigacao.cliente_id ? [obrigacao.cliente_id] : [],
      tipos: [obrigacao.tipo],
      competencia: obrigacao.competencia,
      responsavel: obrigacao.responsavel || '',
      vencimento: obrigacao.vencimento,
      status: obrigacao.status,
      periodo_tipo: obrigacao.periodo_tipo || '',
      periodo_dia_inicial: obrigacao.periodo_dia_inicial?.toString() || '',
      periodo_dia_final: obrigacao.periodo_dia_final?.toString() || '',
      periodo_mes_inicial: obrigacao.periodo_mes_inicial?.toString() || '',
      periodo_mes_final: obrigacao.periodo_mes_final?.toString() || '',
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Tem certeza que deseja excluir esta obrigação?')) return;
    
    await fetch(`/api/obrigacoes/${id}`, {
      method: 'DELETE',
    });
    
    loadClientesComObrigacoes();
  };

  const marcarComoEntregue = async (obrigacao: Obrigacao) => {
    await fetch(`/api/obrigacoes/${obrigacao.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...obrigacao, status: 'entregue' }),
    });

    loadClientesComObrigacoes();
  };

  const getStatusColor = (status: string) => {
    const colors = {
      pendente: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      entregue: 'bg-green-100 text-green-700 border-green-200',
      atrasado: 'bg-red-100 text-red-700 border-red-200',
    };
    return colors[status as keyof typeof colors] || colors.pendente;
  };

  const toggleClienteSelection = (clienteId: number) => {
    setFormData(prev => ({
      ...prev,
      clientes_ids: prev.clientes_ids.includes(clienteId)
        ? prev.clientes_ids.filter(id => id !== clienteId)
        : [...prev.clientes_ids, clienteId]
    }));
  };

  const toggleTipoSelection = (tipo: string) => {
    setFormData(prev => ({
      ...prev,
      tipos: prev.tipos.includes(tipo)
        ? prev.tipos.filter(t => t !== tipo)
        : [...prev.tipos, tipo]
    }));
  };

  const totalObrigacoes = clientesComObrigacoes.reduce((acc, cliente) => 
    acc + (cliente.obrigacoes?.length || 0), 0
  );

  const obrigacoesPendentes = clientesComObrigacoes.reduce((acc, cliente) => 
    acc + (cliente.obrigacoes?.filter(o => o.status === 'pendente').length || 0), 0
  );

  const obrigacoesEntregues = clientesComObrigacoes.reduce((acc, cliente) => 
    acc + (cliente.obrigacoes?.filter(o => o.status === 'entregue').length || 0), 0
  );

  const obrigacoesAtrasadas = clientesComObrigacoes.reduce((acc, cliente) => 
    acc + (cliente.obrigacoes?.filter(o => o.status === 'atrasado').length || 0), 0
  );

  const filteredClientes = clientes.filter(cliente =>
    cliente.nome_empresarial.toLowerCase().includes(searchCliente.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Topbar title="Obrigações Contábeis" />
      
      <div className="ml-64 pt-16 p-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Obrigações por Cliente</h1>
          <div className="flex gap-3">
            <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition">
              <FileText className="w-4 h-4" />
              <span className="text-sm">Gerar Relatório</span>
            </button>
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg hover:shadow-lg transition"
            >
              <Plus className="w-4 h-4" />
              <span className="text-sm font-medium">Nova Obrigação</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-6 mb-6">
          <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
            <p className="text-sm text-gray-500 mb-1">Total de Obrigações</p>
            <p className="text-3xl font-bold text-gray-900">{totalObrigacoes}</p>
          </div>
          <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
            <p className="text-sm text-gray-500 mb-1">Pendentes</p>
            <p className="text-3xl font-bold text-yellow-600">{obrigacoesPendentes}</p>
          </div>
          <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
            <p className="text-sm text-gray-500 mb-1">Entregues</p>
            <p className="text-3xl font-bold text-green-600">{obrigacoesEntregues}</p>
          </div>
          <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
            <p className="text-sm text-gray-500 mb-1">Atrasadas</p>
            <p className="text-3xl font-bold text-red-600">{obrigacoesAtrasadas}</p>
          </div>
        </div>

        {/* Clientes com Obrigações */}
        <div className="space-y-4">
          {clientesComObrigacoes.map(cliente => (
            <div key={cliente.id} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <button
                onClick={() => toggleCliente(cliente.id)}
                className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition"
              >
                <div className="flex items-center gap-3">
                  {expandedClientes.has(cliente.id) ? (
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  ) : (
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  )}
                  <h3 className="text-lg font-semibold text-gray-900">{cliente.nome_empresarial}</h3>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-gray-500">
                    {cliente.obrigacoes?.length || 0} obrigações
                  </span>
                  {cliente.obrigacoes && cliente.obrigacoes.some(o => o.status === 'pendente') && (
                    <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-medium">
                      Pendências
                    </span>
                  )}
                </div>
              </button>

              {expandedClientes.has(cliente.id) && cliente.obrigacoes && cliente.obrigacoes.length > 0 && (
                <div className="border-t border-gray-100">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Tipo</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Competência</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Responsável</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Vencimento</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Período</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {cliente.obrigacoes.map(obrigacao => (
                        <tr key={obrigacao.id} className="hover:bg-gray-50 transition">
                          <td className="px-6 py-4 text-sm font-medium text-gray-900">{obrigacao.tipo}</td>
                          <td className="px-6 py-4 text-sm text-gray-600">{obrigacao.competencia}</td>
                          <td className="px-6 py-4 text-sm text-gray-600">{obrigacao.responsavel || 'Não atribuído'}</td>
                          <td className="px-6 py-4 text-sm text-gray-600">
                            {format(new Date(obrigacao.vencimento), 'dd/MM/yyyy', { locale: ptBR })}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">
                            {obrigacao.periodo_tipo === 'mensal' && obrigacao.periodo_dia_inicial && (
                              <span>Todo dia {obrigacao.periodo_dia_inicial}</span>
                            )}
                            {obrigacao.periodo_tipo === 'periodo' && obrigacao.periodo_dia_inicial && obrigacao.periodo_dia_final && (
                              <span>
                                {obrigacao.periodo_dia_inicial}/{obrigacao.periodo_mes_inicial || 'MM'} a{' '}
                                {obrigacao.periodo_dia_final}/{obrigacao.periodo_mes_final || 'MM'}
                              </span>
                            )}
                            {!obrigacao.periodo_tipo && '-'}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(obrigacao.status)}`}>
                              {obrigacao.status}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              {obrigacao.status === 'pendente' && (
                                <button
                                  onClick={() => marcarComoEntregue(obrigacao)}
                                  className="text-sm text-green-600 hover:text-green-700 font-medium"
                                  title="Marcar como entregue"
                                >
                                  <CheckCircle className="w-4 h-4" />
                                </button>
                              )}
                              <button
                                onClick={() => handleEdit(obrigacao)}
                                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                                title="Editar"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(obrigacao.id)}
                                className="text-sm text-red-600 hover:text-red-700 font-medium"
                                title="Excluir"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {expandedClientes.has(cliente.id) && (!cliente.obrigacoes || cliente.obrigacoes.length === 0) && (
                <div className="px-6 py-8 text-center border-t border-gray-100">
                  <p className="text-sm text-gray-500">Nenhuma obrigação cadastrada para este cliente</p>
                </div>
              )}
            </div>
          ))}

          {clientesComObrigacoes.length === 0 && (
            <div className="bg-white rounded-xl p-12 text-center">
              <p className="text-gray-500">Nenhum cliente cadastrado</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 overflow-y-auto">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl m-4 max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              {editingObrigacao ? 'Editar Obrigação' : 'Nova Obrigação'}
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                {/* Seleção de Clientes */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Clientes {!editingObrigacao && '(selecione um ou mais)'}
                  </label>
                  <input
                    type="text"
                    placeholder="Digite para buscar clientes..."
                    value={searchCliente}
                    onChange={(e) => setSearchCliente(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 mb-2"
                  />
                  <div className="border border-gray-300 rounded-lg p-3 max-h-40 overflow-y-auto">
                    {filteredClientes.length > 0 ? (
                      filteredClientes.map(cliente => (
                        <label key={cliente.id} className="flex items-center gap-2 py-1 cursor-pointer hover:bg-gray-50 px-2 rounded">
                          <input
                            type="checkbox"
                            checked={formData.clientes_ids.includes(cliente.id)}
                            onChange={() => toggleClienteSelection(cliente.id)}
                            className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                          />
                          <span className="text-sm text-gray-700">{cliente.nome_empresarial}</span>
                        </label>
                      ))
                    ) : (
                      <p className="text-sm text-gray-500 text-center py-2">Nenhum cliente encontrado</p>
                    )}
                  </div>
                  {formData.clientes_ids.length === 0 && (
                    <p className="text-xs text-red-600 mt-1">Selecione pelo menos um cliente</p>
                  )}
                  {formData.clientes_ids.length > 0 && (
                    <p className="text-xs text-gray-600 mt-1">
                      {formData.clientes_ids.length} cliente{formData.clientes_ids.length > 1 ? 's' : ''} selecionado{formData.clientes_ids.length > 1 ? 's' : ''}
                    </p>
                  )}
                </div>

                {/* Seleção de Tipos de Obrigação */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tipos de Obrigação {!editingObrigacao && '(selecione um ou mais)'}
                  </label>
                  <div className="border border-gray-300 rounded-lg p-3 max-h-40 overflow-y-auto">
                    {tiposObrigacao.map(tipo => (
                      <label key={tipo.id} className="flex items-center gap-2 py-1 cursor-pointer hover:bg-gray-50 px-2 rounded">
                        <input
                          type="checkbox"
                          checked={formData.tipos.includes(tipo.nome)}
                          onChange={() => toggleTipoSelection(tipo.nome)}
                          className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                        />
                        <span className="text-sm text-gray-700">{tipo.nome}</span>
                      </label>
                    ))}
                  </div>
                  {formData.tipos.length === 0 && (
                    <p className="text-xs text-red-600 mt-1">Selecione pelo menos um tipo</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Competência</label>
                  <input
                    type="text"
                    value={formData.competencia}
                    onChange={(e) => setFormData({ ...formData, competencia: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Ex: 01/2024"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Responsável</label>
                  <select
                    value={formData.responsavel}
                    onChange={(e) => setFormData({ ...formData, responsavel: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="">Selecione um responsável...</option>
                    {usuarios.map(usuario => (
                      <option key={usuario.id} value={usuario.nome}>
                        {usuario.nome}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Vencimento</label>
                  <input
                    type="date"
                    value={formData.vencimento}
                    onChange={(e) => setFormData({ ...formData, vencimento: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    required
                  />
                </div>

                {/* Configuração de Período */}
                <div className="border-t pt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Período da Obrigação</label>
                  <select
                    value={formData.periodo_tipo}
                    onChange={(e) => setFormData({ ...formData, periodo_tipo: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 mb-3"
                  >
                    <option value="">Vencimento único</option>
                    <option value="mensal">Mensal (todo mês no mesmo dia)</option>
                    <option value="periodo">Período específico</option>
                  </select>

                  {formData.periodo_tipo === 'mensal' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Dia do mês</label>
                      <input
                        type="number"
                        min="1"
                        max="31"
                        value={formData.periodo_dia_inicial}
                        onChange={(e) => setFormData({ ...formData, periodo_dia_inicial: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                        placeholder="Ex: 7 (todo dia 7)"
                      />
                    </div>
                  )}

                  {formData.periodo_tipo === 'periodo' && (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">De (dia/mês)</label>
                        <div className="flex gap-2">
                          <input
                            type="number"
                            min="1"
                            max="31"
                            value={formData.periodo_dia_inicial}
                            onChange={(e) => setFormData({ ...formData, periodo_dia_inicial: e.target.value })}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                            placeholder="Dia"
                          />
                          <input
                            type="number"
                            min="1"
                            max="12"
                            value={formData.periodo_mes_inicial}
                            onChange={(e) => setFormData({ ...formData, periodo_mes_inicial: e.target.value })}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                            placeholder="Mês"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Até (dia/mês)</label>
                        <div className="flex gap-2">
                          <input
                            type="number"
                            min="1"
                            max="31"
                            value={formData.periodo_dia_final}
                            onChange={(e) => setFormData({ ...formData, periodo_dia_final: e.target.value })}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                            placeholder="Dia"
                          />
                          <input
                            type="number"
                            min="1"
                            max="12"
                            value={formData.periodo_mes_final}
                            onChange={(e) => setFormData({ ...formData, periodo_mes_final: e.target.value })}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                            placeholder="Mês"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={formData.clientes_ids.length === 0 || formData.tipos.length === 0}
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {editingObrigacao ? 'Salvar Alterações' : 'Criar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
