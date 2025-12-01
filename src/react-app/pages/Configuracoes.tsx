import { useEffect, useState } from 'react';
import Topbar from '../components/Topbar';
import { Plus, Trash2, Users, FileText } from 'lucide-react';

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

export default function Configuracoes() {
  const [activeTab, setActiveTab] = useState<'usuarios' | 'tipos'>('usuarios');
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [tiposObrigacao, setTiposObrigacao] = useState<TipoObrigacao[]>([]);
  const [showUsuarioModal, setShowUsuarioModal] = useState(false);
  const [showTipoModal, setShowTipoModal] = useState(false);
  const [usuarioForm, setUsuarioForm] = useState({ nome: '', email: '', ativo: true });
  const [tipoForm, setTipoForm] = useState({ nome: '' });

  useEffect(() => {
    loadUsuarios();
    loadTiposObrigacao();
  }, []);

  const loadUsuarios = () => {
    fetch('/api/usuarios')
      .then(res => res.json())
      .then(setUsuarios);
  };

  const loadTiposObrigacao = () => {
    fetch('/api/tipos-obrigacoes')
      .then(res => res.json())
      .then(setTiposObrigacao);
  };

  const handleUsuarioSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    await fetch('/api/usuarios', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(usuarioForm),
    });

    setShowUsuarioModal(false);
    setUsuarioForm({ nome: '', email: '', ativo: true });
    loadUsuarios();
  };

  const handleTipoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    await fetch('/api/tipos-obrigacoes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(tipoForm),
    });

    setShowTipoModal(false);
    setTipoForm({ nome: '' });
    loadTiposObrigacao();
  };

  const deleteUsuario = async (id: number) => {
    if (!confirm('Tem certeza que deseja excluir este usuário?')) return;
    
    await fetch(`/api/usuarios/${id}`, { method: 'DELETE' });
    loadUsuarios();
  };

  const deleteTipo = async (id: number) => {
    if (!confirm('Tem certeza que deseja excluir este tipo de obrigação?')) return;
    
    await fetch(`/api/tipos-obrigacoes/${id}`, { method: 'DELETE' });
    loadTiposObrigacao();
  };

  const toggleUsuarioAtivo = async (usuario: Usuario) => {
    await fetch(`/api/usuarios/${usuario.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...usuario, ativo: !usuario.ativo }),
    });
    loadUsuarios();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Topbar title="Configurações" />
      
      <div className="ml-64 pt-16 p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Configurações do Sistema</h1>

        {/* Tabs */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm mb-6">
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab('usuarios')}
              className={`flex items-center gap-2 px-6 py-4 font-medium transition ${
                activeTab === 'usuarios'
                  ? 'text-purple-600 border-b-2 border-purple-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Users className="w-5 h-5" />
              Usuários
            </button>
            <button
              onClick={() => setActiveTab('tipos')}
              className={`flex items-center gap-2 px-6 py-4 font-medium transition ${
                activeTab === 'tipos'
                  ? 'text-purple-600 border-b-2 border-purple-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <FileText className="w-5 h-5" />
              Tipos de Obrigações
            </button>
          </div>

          <div className="p-6">
            {/* Tab Usuários */}
            {activeTab === 'usuarios' && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-gray-900">Gerenciar Usuários</h2>
                  <button
                    onClick={() => setShowUsuarioModal(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg hover:shadow-lg transition"
                  >
                    <Plus className="w-4 h-4" />
                    Novo Usuário
                  </button>
                </div>

                <div className="space-y-2">
                  {usuarios.map(usuario => (
                    <div
                      key={usuario.id}
                      className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition"
                    >
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900">{usuario.nome}</h3>
                        <p className="text-sm text-gray-600">{usuario.email}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={usuario.ativo}
                            onChange={() => toggleUsuarioAtivo(usuario)}
                            className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                          />
                          <span className="text-sm text-gray-700">Ativo</span>
                        </label>
                        <button
                          onClick={() => deleteUsuario(usuario.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {usuarios.length === 0 && (
                    <p className="text-center text-gray-500 py-8">Nenhum usuário cadastrado</p>
                  )}
                </div>
              </div>
            )}

            {/* Tab Tipos de Obrigações */}
            {activeTab === 'tipos' && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-gray-900">Tipos de Obrigações</h2>
                  <button
                    onClick={() => setShowTipoModal(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg hover:shadow-lg transition"
                  >
                    <Plus className="w-4 h-4" />
                    Novo Tipo
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {tiposObrigacao.map(tipo => (
                    <div
                      key={tipo.id}
                      className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition"
                    >
                      <span className="font-medium text-gray-900">{tipo.nome}</span>
                      <button
                        onClick={() => deleteTipo(tipo.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
                {tiposObrigacao.length === 0 && (
                  <p className="text-center text-gray-500 py-8">Nenhum tipo cadastrado</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal Novo Usuário */}
      {showUsuarioModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Novo Usuário</h2>
            <form onSubmit={handleUsuarioSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nome</label>
                  <input
                    type="text"
                    value={usuarioForm.nome}
                    onChange={(e) => setUsuarioForm({ ...usuarioForm, nome: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={usuarioForm.email}
                    onChange={(e) => setUsuarioForm({ ...usuarioForm, email: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    required
                  />
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowUsuarioModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg hover:shadow-lg transition"
                >
                  Criar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Novo Tipo */}
      {showTipoModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Novo Tipo de Obrigação</h2>
            <form onSubmit={handleTipoSubmit}>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nome do Tipo</label>
                <input
                  type="text"
                  value={tipoForm.nome}
                  onChange={(e) => setTipoForm({ nome: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Ex: DARF, DAS, etc."
                  required
                />
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowTipoModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg hover:shadow-lg transition"
                >
                  Criar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
