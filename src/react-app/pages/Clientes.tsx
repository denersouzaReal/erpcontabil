import { useEffect, useState } from 'react';
import Topbar from '../components/Topbar';
import { Plus, Search, Edit, Trash2 } from 'lucide-react';

interface Cliente {
  id: number;
  nome_empresarial: string;
  cnpj_cpf: string;
  regime_tributario: string;
  email: string;
  telefone: string;
  endereco_completo: string;
  responsavel_interno: string;
  responsavel_contabil: string;
}

export default function Clientes() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    nome_empresarial: '',
    cnpj_cpf: '',
    regime_tributario: '',
    email: '',
    telefone: '',
    endereco_completo: '',
    responsavel_interno: '',
    responsavel_contabil: '',
  });

  useEffect(() => {
    loadClientes();
  }, []);

  const loadClientes = () => {
    fetch('/api/clientes')
      .then(res => res.json())
      .then(setClientes);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const url = editingId ? `/api/clientes/${editingId}` : '/api/clientes';
    const method = editingId ? 'PUT' : 'POST';
    
    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });

    closeModal();
    loadClientes();
  };

  const handleEdit = (cliente: Cliente) => {
    setEditingId(cliente.id);
    setFormData({
      nome_empresarial: cliente.nome_empresarial,
      cnpj_cpf: cliente.cnpj_cpf,
      regime_tributario: cliente.regime_tributario,
      email: cliente.email,
      telefone: cliente.telefone,
      endereco_completo: cliente.endereco_completo,
      responsavel_interno: cliente.responsavel_interno,
      responsavel_contabil: cliente.responsavel_contabil,
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Tem certeza que deseja excluir este cliente?')) return;
    
    await fetch(`/api/clientes/${id}`, { method: 'DELETE' });
    loadClientes();
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingId(null);
    setFormData({
      nome_empresarial: '',
      cnpj_cpf: '',
      regime_tributario: '',
      email: '',
      telefone: '',
      endereco_completo: '',
      responsavel_interno: '',
      responsavel_contabil: '',
    });
  };

  const filteredClientes = clientes.filter(cliente =>
    cliente.nome_empresarial.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cliente.cnpj_cpf.includes(searchTerm)
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Topbar title="Cadastro de Clientes" />
      
      <div className="ml-64 pt-16 p-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Clientes</h1>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg hover:shadow-lg transition"
          >
            <Plus className="w-4 h-4" />
            <span className="text-sm font-medium">Novo Cliente</span>
          </button>
        </div>

        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por nome ou CNPJ/CPF..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Nome Empresarial</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">CNPJ/CPF</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Regime</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Email</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Telefone</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Responsável</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredClientes.map(cliente => (
                <tr key={cliente.id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{cliente.nome_empresarial}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{cliente.cnpj_cpf}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{cliente.regime_tributario || 'N/A'}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{cliente.email || 'N/A'}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{cliente.telefone || 'N/A'}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{cliente.responsavel_interno || 'N/A'}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleEdit(cliente)}
                        className="p-1 hover:bg-purple-100 rounded transition"
                      >
                        <Edit className="w-4 h-4 text-purple-600" />
                      </button>
                      <button
                        onClick={() => handleDelete(cliente.id)}
                        className="p-1 hover:bg-red-100 rounded transition"
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {filteredClientes.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500">Nenhum cliente encontrado</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 overflow-y-auto">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl m-4">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              {editingId ? 'Editar Cliente' : 'Novo Cliente'}
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nome Empresarial</label>
                  <input
                    type="text"
                    value={formData.nome_empresarial}
                    onChange={(e) => setFormData({ ...formData, nome_empresarial: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">CNPJ/CPF</label>
                  <input
                    type="text"
                    value={formData.cnpj_cpf}
                    onChange={(e) => setFormData({ ...formData, cnpj_cpf: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Regime Tributário</label>
                  <select
                    value={formData.regime_tributario}
                    onChange={(e) => setFormData({ ...formData, regime_tributario: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="">Selecione...</option>
                    <option value="Simples Nacional">Simples Nacional</option>
                    <option value="Lucro Presumido">Lucro Presumido</option>
                    <option value="Lucro Real">Lucro Real</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Telefone</label>
                  <input
                    type="text"
                    value={formData.telefone}
                    onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Endereço Completo</label>
                  <input
                    type="text"
                    value={formData.endereco_completo}
                    onChange={(e) => setFormData({ ...formData, endereco_completo: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Responsável Interno</label>
                  <input
                    type="text"
                    value={formData.responsavel_interno}
                    onChange={(e) => setFormData({ ...formData, responsavel_interno: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Responsável Contábil</label>
                  <input
                    type="text"
                    value={formData.responsavel_contabil}
                    onChange={(e) => setFormData({ ...formData, responsavel_contabil: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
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
                  {editingId ? 'Salvar' : 'Criar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
