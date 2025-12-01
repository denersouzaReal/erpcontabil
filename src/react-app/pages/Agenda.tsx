import { useEffect, useState } from 'react';
import Topbar from '../components/Topbar';
import { Plus, ChevronLeft, ChevronRight, CheckSquare, FileText, Calendar as CalendarIcon, Edit2, Trash2 } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, addMonths, subMonths } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface AgendaItem {
  tipo: 'evento' | 'tarefa' | 'obrigacao';
  id: number;
  titulo: string;
  data: string;
  descricao?: string;
  participantes?: string;
  responsavel?: string;
  status?: string;
  prioridade?: string;
  cliente_nome?: string;
}

interface Compromisso {
  id: number;
  titulo: string;
  participantes: string;
  data_hora: string;
  descricao: string;
}

export default function Agenda() {
  const [items, setItems] = useState<AgendaItem[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showModal, setShowModal] = useState(false);
  const [editingEvento, setEditingEvento] = useState<Compromisso | null>(null);
  const [formData, setFormData] = useState({
    titulo: '',
    participantes: '',
    data_hora: '',
    descricao: '',
  });

  useEffect(() => {
    loadAgendaItems();
  }, []);

  const loadAgendaItems = () => {
    fetch('/api/agenda/items')
      .then(res => res.json())
      .then(setItems);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingEvento) {
      await fetch(`/api/compromissos/${editingEvento.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
    } else {
      await fetch('/api/compromissos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
    }

    closeModal();
    loadAgendaItems();
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingEvento(null);
    setFormData({
      titulo: '',
      participantes: '',
      data_hora: '',
      descricao: '',
    });
  };

  const handleEditEvento = async (id: number) => {
    const response = await fetch(`/api/compromissos/${id}`);
    const evento = await response.json();
    
    setEditingEvento(evento);
    setFormData({
      titulo: evento.titulo,
      participantes: evento.participantes || '',
      data_hora: evento.data_hora,
      descricao: evento.descricao || '',
    });
    setShowModal(true);
  };

  const handleDeleteEvento = async (id: number) => {
    if (!confirm('Tem certeza que deseja excluir este evento?')) return;
    
    await fetch(`/api/compromissos/${id}`, {
      method: 'DELETE',
    });
    
    loadAgendaItems();
  };

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const getItemsForDay = (day: Date) => {
    return items.filter(item => {
      const itemDate = new Date(item.data);
      return isSameDay(itemDate, day);
    });
  };

  const selectedDayItems = getItemsForDay(selectedDate);

  const getItemColor = (tipo: string) => {
    switch(tipo) {
      case 'evento':
        return 'from-purple-50 to-purple-100 border-purple-200';
      case 'tarefa':
        return 'from-blue-50 to-blue-100 border-blue-200';
      case 'obrigacao':
        return 'from-orange-50 to-orange-100 border-orange-200';
      default:
        return 'from-gray-50 to-gray-100 border-gray-200';
    }
  };

  const getItemIcon = (tipo: string) => {
    switch(tipo) {
      case 'evento':
        return <CalendarIcon className="w-4 h-4" />;
      case 'tarefa':
        return <CheckSquare className="w-4 h-4" />;
      case 'obrigacao':
        return <FileText className="w-4 h-4" />;
      default:
        return null;
    }
  };

  const getItemLabel = (tipo: string) => {
    switch(tipo) {
      case 'evento':
        return 'Evento';
      case 'tarefa':
        return 'Tarefa';
      case 'obrigacao':
        return 'Obrigação';
      default:
        return '';
    }
  };

  const countItemsByType = (day: Date) => {
    const dayItems = getItemsForDay(day);
    return {
      eventos: dayItems.filter(i => i.tipo === 'evento').length,
      tarefas: dayItems.filter(i => i.tipo === 'tarefa').length,
      obrigacoes: dayItems.filter(i => i.tipo === 'obrigacao').length,
    };
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Topbar title="Agenda" />
      
      <div className="ml-64 pt-16 p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Calendário Unificado</h1>
            <p className="text-sm text-gray-600 mt-1">Visualize tarefas, obrigações e eventos em um só lugar</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg hover:shadow-lg transition"
          >
            <Plus className="w-4 h-4" />
            <span className="text-sm font-medium">Novo Evento</span>
          </button>
        </div>

        {/* Legend */}
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm mb-6">
          <div className="flex items-center gap-6">
            <span className="text-sm font-medium text-gray-700">Legenda:</span>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-purple-600 rounded-full"></div>
              <span className="text-sm text-gray-600">Eventos</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
              <span className="text-sm text-gray-600">Tarefas</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-orange-600 rounded-full"></div>
              <span className="text-sm text-gray-600">Obrigações</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-6">
          {/* Calendar */}
          <div className="col-span-2 bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">
                {format(currentDate, 'MMMM yyyy', { locale: ptBR })}
              </h2>
              <div className="flex gap-2">
                <button
                  onClick={() => setCurrentDate(subMonths(currentDate, 1))}
                  className="p-2 hover:bg-gray-100 rounded-lg transition"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setCurrentDate(addMonths(currentDate, 1))}
                  className="p-2 hover:bg-gray-100 rounded-lg transition"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-2">
              {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(day => (
                <div key={day} className="text-center text-sm font-semibold text-gray-600 py-2">
                  {day}
                </div>
              ))}
              
              {/* Empty cells for days before month starts */}
              {Array.from({ length: monthStart.getDay() }).map((_, i) => (
                <div key={`empty-${i}`} className="aspect-square"></div>
              ))}
              
              {daysInMonth.map(day => {
                const counts = countItemsByType(day);
                const hasItems = counts.eventos + counts.tarefas + counts.obrigacoes > 0;
                const isSelected = isSameDay(day, selectedDate);
                const isToday = isSameDay(day, new Date());
                
                return (
                  <button
                    key={day.toISOString()}
                    onClick={() => setSelectedDate(day)}
                    className={`aspect-square p-2 rounded-lg transition ${
                      isSelected
                        ? 'bg-purple-600 text-white'
                        : isToday
                        ? 'bg-purple-100 text-purple-900'
                        : 'hover:bg-gray-100'
                    }`}
                  >
                    <div className="text-sm font-medium">{format(day, 'd')}</div>
                    {hasItems && (
                      <div className="flex justify-center gap-0.5 mt-1">
                        {counts.eventos > 0 && (
                          <div className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-purple-600'}`} />
                        )}
                        {counts.tarefas > 0 && (
                          <div className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-blue-600'}`} />
                        )}
                        {counts.obrigacoes > 0 && (
                          <div className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-orange-600'}`} />
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Day Details */}
          <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm max-h-[600px] overflow-y-auto">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {format(selectedDate, "d 'de' MMMM", { locale: ptBR })}
            </h3>
            
            <div className="space-y-3">
              {selectedDayItems.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-8">
                  Nenhum item neste dia
                </p>
              ) : (
                selectedDayItems.map(item => (
                  <div
                    key={`${item.tipo}-${item.id}`}
                    className={`p-4 bg-gradient-to-br rounded-lg border ${getItemColor(item.tipo)}`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {getItemIcon(item.tipo)}
                        <h4 className="font-semibold text-gray-900 text-sm">{item.titulo}</h4>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                        item.tipo === 'evento' ? 'bg-purple-200 text-purple-800' :
                        item.tipo === 'tarefa' ? 'bg-blue-200 text-blue-800' :
                        'bg-orange-200 text-orange-800'
                      }`}>
                        {getItemLabel(item.tipo)}
                      </span>
                    </div>

                    {item.cliente_nome && (
                      <p className="text-sm text-gray-700 mb-1">
                        <span className="font-medium">Cliente:</span> {item.cliente_nome}
                      </p>
                    )}

                    {item.tipo === 'evento' && (
                      <>
                        {item.data && (
                          <p className="text-xs text-gray-600 mb-1">
                            <span className="font-medium">Horário:</span> {format(new Date(item.data), 'HH:mm')}
                          </p>
                        )}
                        {item.participantes && (
                          <p className="text-xs text-gray-600 mb-1">
                            <span className="font-medium">Participantes:</span> {item.participantes}
                          </p>
                        )}
                      </>
                    )}

                    {item.tipo === 'tarefa' && (
                      <>
                        {item.responsavel && (
                          <p className="text-xs text-gray-600 mb-1">
                            <span className="font-medium">Responsável:</span> {item.responsavel}
                          </p>
                        )}
                        {item.status && (
                          <p className="text-xs text-gray-600 mb-1">
                            <span className="font-medium">Status:</span> {item.status.replace('_', ' ')}
                          </p>
                        )}
                        {item.prioridade && (
                          <span className={`inline-block text-xs px-2 py-0.5 rounded ${
                            item.prioridade === 'alta' ? 'bg-red-100 text-red-700' :
                            item.prioridade === 'normal' ? 'bg-blue-100 text-blue-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {item.prioridade}
                          </span>
                        )}
                      </>
                    )}

                    {item.tipo === 'obrigacao' && (
                      <>
                        {item.descricao && (
                          <p className="text-xs text-gray-600 mb-1">
                            <span className="font-medium">Competência:</span> {item.descricao}
                          </p>
                        )}
                        {item.responsavel && (
                          <p className="text-xs text-gray-600 mb-1">
                            <span className="font-medium">Responsável:</span> {item.responsavel}
                          </p>
                        )}
                        {item.status && (
                          <span className={`inline-block text-xs px-2 py-0.5 rounded ${
                            item.status === 'pendente' ? 'bg-yellow-100 text-yellow-700' :
                            item.status === 'entregue' ? 'bg-green-100 text-green-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {item.status}
                          </span>
                        )}
                      </>
                    )}

                    {item.descricao && item.tipo === 'evento' && (
                      <p className="text-sm text-gray-700 mt-2 pt-2 border-t border-opacity-30">
                        {item.descricao}
                      </p>
                    )}

                    {/* Actions for eventos */}
                    {item.tipo === 'evento' && (
                      <div className="flex gap-2 mt-3 pt-2 border-t border-opacity-30">
                        <button
                          onClick={() => handleEditEvento(item.id)}
                          className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 text-xs bg-white/50 text-purple-700 rounded hover:bg-white transition"
                        >
                          <Edit2 className="w-3 h-3" />
                          Editar
                        </button>
                        <button
                          onClick={() => handleDeleteEvento(item.id)}
                          className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 text-xs bg-white/50 text-red-700 rounded hover:bg-white transition"
                        >
                          <Trash2 className="w-3 h-3" />
                          Excluir
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal para Novo/Editar Evento */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              {editingEvento ? 'Editar Evento' : 'Novo Evento'}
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
                  <label className="block text-sm font-medium text-gray-700 mb-1">Data e Horário</label>
                  <input
                    type="datetime-local"
                    value={formData.data_hora}
                    onChange={(e) => setFormData({ ...formData, data_hora: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Participantes</label>
                  <input
                    type="text"
                    value={formData.participantes}
                    onChange={(e) => setFormData({ ...formData, participantes: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Separados por vírgula"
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
                  {editingEvento ? 'Salvar Alterações' : 'Criar Evento'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
