import { useEffect, useState } from 'react';
import Topbar from '../components/Topbar';
import { Plus, Filter, Bell, Edit2, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface Tarefa {
  id: number;
  titulo: string;
  descricao: string;
  cliente_nome: string;
  responsavel: string;
  prazo: string;
  status: string;
  prioridade: string;
}

interface Usuario {
  id: number;
  nome: string;
  email: string;
  ativo: boolean;
}

interface NotificacaoConfig {
  meio_google_agenda: boolean;
  meio_email: boolean;
  meio_whatsapp: boolean;
  periodicidade: string;
  dias_antes_prazo: number;
}

export default function Tarefas() {
  const [tarefas, setTarefas] = useState<Tarefa[]>([]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [showNotificacoes, setShowNotificacoes] = useState(false);
  const [editingTarefa, setEditingTarefa] = useState<Tarefa | null>(null);
  const [draggedTask, setDraggedTask] = useState<Tarefa | null>(null);
  const [formData, setFormData] = useState({
    titulo: '',
    descricao: '',
    responsavel: '',
    prazo: '',
    status: 'a_fazer',
    prioridade: 'normal',
  });
  const [notificacoes, setNotificacoes] = useState<NotificacaoConfig>({
    meio_google_agenda: false,
    meio_email: false,
    meio_whatsapp: false,
    periodicidade: 'uma_vez',
    dias_antes_prazo: 5,
  });

  useEffect(() => {
    loadTarefas();
    loadUsuarios();
  }, []);

  const loadTarefas = () => {
    fetch('/api/tarefas')
      .then(res => res.json())
      .then(setTarefas);
  };

  const loadUsuarios = () => {
    fetch('/api/usuarios')
      .then(res => res.json())
      .then(data => setUsuarios(data.filter((u: Usuario) => u.ativo)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const payload = {
      ...formData,
      notificacoes: showNotificacoes ? notificacoes : null,
    };

    if (editingTarefa) {
      await fetch(`/api/tarefas/${editingTarefa.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    } else {
      await fetch('/api/tarefas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    }

    closeModal();
    loadTarefas();
  };

  const closeModal = () => {
    setShowModal(false);
    setShowNotificacoes(false);
    setEditingTarefa(null);
    setFormData({
      titulo: '',
      descricao: '',
      responsavel: '',
      prazo: '',
      status: 'a_fazer',
      prioridade: 'normal',
    });
    setNotificacoes({
      meio_google_agenda: false,
      meio_email: false,
      meio_whatsapp: false,
      periodicidade: 'uma_vez',
      dias_antes_prazo: 5,
    });
  };

  const handleEdit = (tarefa: Tarefa) => {
    setEditingTarefa(tarefa);
    setFormData({
      titulo: tarefa.titulo,
      descricao: tarefa.descricao || '',
      responsavel: tarefa.responsavel,
      prazo: tarefa.prazo || '',
      status: tarefa.status,
      prioridade: tarefa.prioridade,
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Tem certeza que deseja excluir esta tarefa?')) return;
    
    await fetch(`/api/tarefas/${id}`, {
      method: 'DELETE',
    });
    
    loadTarefas();
  };

  const handleDragStart = (e: React.DragEvent, tarefa: Tarefa) => {
    setDraggedTask(tarefa);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = async (e: React.DragEvent, newStatus: string) => {
    e.preventDefault();
    
    if (!draggedTask) return;
    
    await fetch(`/api/tarefas/${draggedTask.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...draggedTask, status: newStatus }),
    });

    setDraggedTask(null);
    loadTarefas();
  };

  const columns = [
    { id: 'a_fazer', title: 'A Fazer', color: 'gray' },
    { id: 'em_andamento', title: 'Em Andamento', color: 'blue' },
    { id: 'aguardando_cliente', title: 'Aguardando Cliente', color: 'yellow' },
    { id: 'concluido', title: 'Concluído', color: 'green' },
  ];

  const getPriorityColor = (prioridade: string) => {
    const colors = {
      alta: 'bg-red-100 text-red-700 border-red-200',
      normal: 'bg-blue-100 text-blue-700 border-blue-200',
      baixa: 'bg-gray-100 text-gray-700 border-gray-200',
    };
    return colors[prioridade as keyof typeof colors] || colors.normal;
  };

  const toggleMeioNotificacao = (meio: keyof Omit<NotificacaoConfig, 'periodicidade' | 'dias_antes_prazo'>) => {
    setNotificacoes(prev => ({
      ...prev,
      [meio]: !prev[meio],
    }));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Topbar title="Tarefas" />
      
      <div className="ml-64 pt-16 p-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Kanban de Tarefas</h1>
          <div className="flex gap-3">
            <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition">
              <Filter className="w-4 h-4" />
              <span className="text-sm">Filtros</span>
            </button>
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg hover:shadow-lg transition"
            >
              <Plus className="w-4 h-4" />
              <span className="text-sm font-medium">Nova Tarefa</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-4">
          {columns.map(column => (
            <div 
              key={column.id} 
              className="bg-gray-100 rounded-xl p-4 min-h-[500px]"
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, column.id)}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">{column.title}</h3>
                <span className="text-xs bg-white px-2 py-1 rounded-full text-gray-600">
                  {tarefas.filter(t => t.status === column.id).length}
                </span>
              </div>
              
              <div className="space-y-3">
                {tarefas
                  .filter(tarefa => tarefa.status === column.id)
                  .map(tarefa => (
                    <div
                      key={tarefa.id}
                      className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm hover:shadow-md transition cursor-move"
                      draggable
                      onDragStart={(e) => handleDragStart(e, tarefa)}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-medium text-gray-900 text-sm flex-1">{tarefa.titulo}</h4>
                        <span className={`text-xs px-2 py-1 rounded border ${getPriorityColor(tarefa.prioridade)}`}>
                          {tarefa.prioridade}
                        </span>
                      </div>
                      
                      {tarefa.descricao && (
                        <p className="text-xs text-gray-600 mb-2 line-clamp-2">{tarefa.descricao}</p>
                      )}
                      
                      {tarefa.cliente_nome && (
                        <p className="text-xs text-gray-600 mb-2">{tarefa.cliente_nome}</p>
                      )}
                      
                      <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
                        <span className="text-xs text-gray-500">{tarefa.responsavel}</span>
                        {tarefa.prazo && (
                          <span className="text-xs text-gray-500">
                            {format(new Date(tarefa.prazo), 'dd/MM', { locale: ptBR })}
                          </span>
                        )}
                      </div>
                      
                      {/* Actions */}
                      <div className="flex gap-2 mt-3">
                        <button
                          onClick={() => handleEdit(tarefa)}
                          className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 text-xs bg-blue-50 text-blue-700 rounded hover:bg-blue-100 transition"
                        >
                          <Edit2 className="w-3 h-3" />
                          Editar
                        </button>
                        <button
                          onClick={() => handleDelete(tarefa.id)}
                          className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 text-xs bg-red-50 text-red-700 rounded hover:bg-red-100 transition"
                        >
                          <Trash2 className="w-3 h-3" />
                          Excluir
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 overflow-y-auto">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl m-4 max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              {editingTarefa ? 'Editar Tarefa' : 'Nova Tarefa'}
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Título</label>
                  <input
                    type="text"
                    value={formData.titulo}
                    onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
                  <textarea
                    value={formData.descricao}
                    onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Responsável</label>
                    <select
                      value={formData.responsavel}
                      onChange={(e) => setFormData({ ...formData, responsavel: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                      required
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
                    <label className="block text-sm font-medium text-gray-700 mb-1">Prazo</label>
                    <input
                      type="date"
                      value={formData.prazo}
                      onChange={(e) => setFormData({ ...formData, prazo: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      {columns.map(col => (
                        <option key={col.id} value={col.id}>{col.title}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Prioridade</label>
                    <select
                      value={formData.prioridade}
                      onChange={(e) => setFormData({ ...formData, prioridade: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="baixa">Baixa</option>
                      <option value="normal">Normal</option>
                      <option value="alta">Alta</option>
                    </select>
                  </div>
                </div>

                {/* Notificações Toggle */}
                {!editingTarefa && (
                  <>
                    <div className="border-t border-gray-200 pt-4">
                      <button
                        type="button"
                        onClick={() => setShowNotificacoes(!showNotificacoes)}
                        className="flex items-center gap-2 text-purple-600 hover:text-purple-700 font-medium"
                      >
                        <Bell className="w-4 h-4" />
                        <span className="text-sm">
                          {showNotificacoes ? 'Ocultar' : 'Configurar'} Notificações
                        </span>
                      </button>
                    </div>

                    {/* Configurações de Notificação */}
                    {showNotificacoes && (
                      <div className="bg-purple-50 rounded-lg p-4 border border-purple-200 space-y-4">
                        <h3 className="font-semibold text-gray-900 text-sm">Configurar Notificações</h3>
                        
                        {/* Meios de Notificação */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Meios de Notificação
                          </label>
                          <div className="space-y-2">
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={notificacoes.meio_google_agenda}
                                onChange={() => toggleMeioNotificacao('meio_google_agenda')}
                                className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                              />
                              <span className="text-sm text-gray-700">Agenda do Google</span>
                            </label>
                            
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={notificacoes.meio_email}
                                onChange={() => toggleMeioNotificacao('meio_email')}
                                className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                              />
                              <span className="text-sm text-gray-700">Email</span>
                            </label>
                            
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={notificacoes.meio_whatsapp}
                                onChange={() => toggleMeioNotificacao('meio_whatsapp')}
                                className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                              />
                              <span className="text-sm text-gray-700">WhatsApp</span>
                            </label>
                          </div>
                        </div>

                        {/* Periodicidade */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Periodicidade
                          </label>
                          <select
                            value={notificacoes.periodicidade}
                            onChange={(e) => setNotificacoes({ ...notificacoes, periodicidade: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white"
                          >
                            <option value="uma_vez">Uma vez única</option>
                            <option value="uma_vez_dia">Uma vez por dia</option>
                            <option value="toda_semana">Toda semana</option>
                          </select>
                        </div>

                        {/* Dias antes do prazo */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Notificar quantos dias antes do prazo?
                          </label>
                          <div className="grid grid-cols-4 gap-2">
                            {[1, 3, 5, 7, 10, 15, 20, 30].map(dias => (
                              <button
                                key={dias}
                                type="button"
                                onClick={() => setNotificacoes({ ...notificacoes, dias_antes_prazo: dias })}
                                className={`px-3 py-2 rounded-lg border text-sm font-medium transition ${
                                  notificacoes.dias_antes_prazo === dias
                                    ? 'bg-purple-600 text-white border-purple-600'
                                    : 'bg-white text-gray-700 border-gray-300 hover:border-purple-400'
                                }`}
                              >
                                {dias} {dias === 1 ? 'dia' : 'dias'}
                              </button>
                            ))}
                          </div>
                          <div className="mt-2">
                            <input
                              type="number"
                              min="1"
                              max="365"
                              value={notificacoes.dias_antes_prazo}
                              onChange={(e) => setNotificacoes({ ...notificacoes, dias_antes_prazo: parseInt(e.target.value) || 5 })}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                              placeholder="Ou digite um valor personalizado"
                            />
                          </div>
                        </div>

                        {/* Resumo */}
                        <div className="bg-white rounded-lg p-3 border border-purple-200">
                          <p className="text-xs text-gray-600 mb-1 font-medium">Resumo das Notificações:</p>
                          <p className="text-xs text-gray-700">
                            {notificacoes.meio_google_agenda || notificacoes.meio_email || notificacoes.meio_whatsapp ? (
                              <>
                                Você será notificado via{' '}
                                {[
                                  notificacoes.meio_google_agenda && 'Agenda do Google',
                                  notificacoes.meio_email && 'Email',
                                  notificacoes.meio_whatsapp && 'WhatsApp'
                                ].filter(Boolean).join(', ')}{' '}
                                {notificacoes.periodicidade === 'uma_vez' && 'uma vez única'}{' '}
                                {notificacoes.periodicidade === 'uma_vez_dia' && 'uma vez por dia'}{' '}
                                {notificacoes.periodicidade === 'toda_semana' && 'toda semana'},{' '}
                                começando {notificacoes.dias_antes_prazo} {notificacoes.dias_antes_prazo === 1 ? 'dia' : 'dias'} antes do prazo.
                              </>
                            ) : (
                              'Nenhum meio de notificação selecionado'
                            )}
                          </p>
                        </div>
                      </div>
                    )}
                  </>
                )}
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
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg hover:shadow-lg transition"
                >
                  {editingTarefa ? 'Salvar Alterações' : 'Criar Tarefa'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
