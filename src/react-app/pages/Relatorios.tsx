import { useState } from 'react';
import Topbar from '../components/Topbar';
import { FileText, Download, Filter } from 'lucide-react';

export default function Relatorios() {
  const [selectedReport, setSelectedReport] = useState('');
  const [filters, setFilters] = useState({
    dataInicio: '',
    dataFim: '',
    cliente: '',
    responsavel: '',
  });

  const relatorios = [
    {
      id: 'obrigacoes-competencia',
      nome: 'Obrigações por Competência',
      descricao: 'Lista de obrigações agrupadas por período de competência',
    },
    {
      id: 'tarefas-funcionario',
      nome: 'Tarefas por Funcionário',
      descricao: 'Distribuição de tarefas entre os membros da equipe',
    },
    {
      id: 'pendencias-cliente',
      nome: 'Pendências por Cliente',
      descricao: 'Clientes com obrigações ou tarefas pendentes',
    },
    {
      id: 'compromissos-semana',
      nome: 'Compromissos da Semana',
      descricao: 'Agenda de compromissos para os próximos 7 dias',
    },
    {
      id: 'produtividade-equipe',
      nome: 'Produtividade da Equipe',
      descricao: 'Análise de tarefas concluídas por funcionário',
    },
    {
      id: 'vencimentos-proximos',
      nome: 'Vencimentos Próximos',
      descricao: 'Obrigações com vencimento nos próximos 30 dias',
    },
  ];

  const handleGenerateReport = (format: string) => {
    alert(`Gerando relatório em formato ${format}...`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Topbar title="Relatórios" />
      
      <div className="ml-64 pt-16 p-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Relatórios</h1>
        </div>

        <div className="grid grid-cols-3 gap-6">
          {/* Relatórios Disponíveis */}
          <div className="col-span-1 bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Relatórios Disponíveis</h2>
            <div className="space-y-2">
              {relatorios.map(relatorio => (
                <button
                  key={relatorio.id}
                  onClick={() => setSelectedReport(relatorio.id)}
                  className={`w-full text-left p-4 rounded-lg border transition ${
                    selectedReport === relatorio.id
                      ? 'border-purple-600 bg-purple-50'
                      : 'border-gray-200 hover:border-purple-300 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <FileText className={`w-5 h-5 mt-0.5 ${
                      selectedReport === relatorio.id ? 'text-purple-600' : 'text-gray-400'
                    }`} />
                    <div>
                      <p className={`font-medium ${
                        selectedReport === relatorio.id ? 'text-purple-900' : 'text-gray-900'
                      }`}>
                        {relatorio.nome}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">{relatorio.descricao}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Filtros e Visualização */}
          <div className="col-span-2 space-y-6">
            {/* Filtros */}
            <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <Filter className="w-5 h-5 text-gray-400" />
                <h3 className="text-lg font-semibold text-gray-900">Filtros</h3>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Data Início</label>
                  <input
                    type="date"
                    value={filters.dataInicio}
                    onChange={(e) => setFilters({ ...filters, dataInicio: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Data Fim</label>
                  <input
                    type="date"
                    value={filters.dataFim}
                    onChange={(e) => setFilters({ ...filters, dataFim: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Cliente</label>
                  <input
                    type="text"
                    value={filters.cliente}
                    onChange={(e) => setFilters({ ...filters, cliente: e.target.value })}
                    placeholder="Filtrar por cliente..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Responsável</label>
                  <input
                    type="text"
                    value={filters.responsavel}
                    onChange={(e) => setFilters({ ...filters, responsavel: e.target.value })}
                    placeholder="Filtrar por responsável..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>
            </div>

            {/* Painel de Visualização */}
            <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Visualização do Relatório</h3>
              
              {selectedReport ? (
                <div>
                  <div className="bg-gray-50 rounded-lg p-8 mb-6 text-center">
                    <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">
                      Selecione um formato para exportar o relatório:
                    </p>
                    <p className="text-sm text-gray-500 mt-2">
                      {relatorios.find(r => r.id === selectedReport)?.nome}
                    </p>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => handleGenerateReport('PDF')}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg hover:shadow-lg transition"
                    >
                      <Download className="w-4 h-4" />
                      <span className="font-medium">Exportar PDF</span>
                    </button>
                    
                    <button
                      onClick={() => handleGenerateReport('Excel')}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg hover:shadow-lg transition"
                    >
                      <Download className="w-4 h-4" />
                      <span className="font-medium">Exportar Excel</span>
                    </button>
                    
                    <button
                      onClick={() => handleGenerateReport('CSV')}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:shadow-lg transition"
                    >
                      <Download className="w-4 h-4" />
                      <span className="font-medium">Exportar CSV</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-gray-50 rounded-lg p-12 text-center">
                  <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">
                    Selecione um relatório na lista à esquerda para visualizar
                  </p>
                </div>
              )}
            </div>

            {/* Histórico de Relatórios */}
            <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Relatórios Recentes</h3>
              <div className="space-y-3">
                {[
                  { nome: 'Obrigações por Competência', data: '15/01/2024', formato: 'PDF' },
                  { nome: 'Tarefas por Funcionário', data: '12/01/2024', formato: 'Excel' },
                  { nome: 'Produtividade da Equipe', data: '10/01/2024', formato: 'PDF' },
                ].map((rel, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                        <FileText className="w-5 h-5 text-purple-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{rel.nome}</p>
                        <p className="text-xs text-gray-500">{rel.data} • {rel.formato}</p>
                      </div>
                    </div>
                    <button className="p-2 hover:bg-white rounded-lg transition">
                      <Download className="w-4 h-4 text-gray-600" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
