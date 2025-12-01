import { useEffect, useState } from 'react';
import { Calendar, CheckSquare, Users, AlertCircle } from 'lucide-react';
import Topbar from '../components/Topbar';
import StatCard from '../components/StatCard';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface DashboardStats {
  obrigacoesDia: number;
  tarefasPendentes: number;
  compromissosHoje: number;
  clientesPendencias: number;
}

interface TarefaMes {
  mes: string;
  total: number;
  concluidas: number;
}

interface Atividade {
  titulo: string;
  responsavel: string;
  updated_at: string;
  cliente: string;
}

interface Vencimento {
  tipo: string;
  vencimento: string;
  responsavel: string;
  cliente: string;
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    obrigacoesDia: 0,
    tarefasPendentes: 0,
    compromissosHoje: 0,
    clientesPendencias: 0,
  });
  const [tarefasMes, setTarefasMes] = useState<TarefaMes[]>([]);
  const [atividades, setAtividades] = useState<Atividade[]>([]);
  const [vencimentos, setVencimentos] = useState<Vencimento[]>([]);

  useEffect(() => {
    fetch('/api/dashboard/stats')
      .then(res => res.json())
      .then(setStats);

    fetch('/api/dashboard/tarefas-mes')
      .then(res => res.json())
      .then(setTarefasMes);

    fetch('/api/dashboard/atividades')
      .then(res => res.json())
      .then(setAtividades);

    fetch('/api/dashboard/proximos-vencimentos')
      .then(res => res.json())
      .then(setVencimentos);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <Topbar title="Dashboard Geral" />
      
      <div className="ml-64 pt-16 p-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Obrigações do Dia"
            value={stats.obrigacoesDia}
            icon={<AlertCircle className="w-6 h-6 text-white" />}
            color="purple"
          />
          <StatCard
            title="Tarefas Pendentes"
            value={stats.tarefasPendentes}
            icon={<CheckSquare className="w-6 h-6 text-white" />}
            color="blue"
          />
          <StatCard
            title="Compromissos Hoje"
            value={stats.compromissosHoje}
            icon={<Calendar className="w-6 h-6 text-white" />}
            color="green"
          />
          <StatCard
            title="Clientes com Pendências"
            value={stats.clientesPendencias}
            icon={<Users className="w-6 h-6 text-white" />}
            color="orange"
          />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Tarefas Concluídas no Mês</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={tarefasMes}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="mes" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip />
                <Bar dataKey="concluidas" fill="#9333ea" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Total de Tarefas</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={tarefasMes}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="mes" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip />
                <Bar dataKey="total" fill="#6366f1" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Activity and Deadlines */}
        <div className="grid grid-cols-2 gap-6">
          <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Últimas Atividades</h3>
            <div className="space-y-4">
              {atividades.map((atividade, idx) => (
                <div key={idx} className="flex items-start gap-3 pb-4 border-b border-gray-100 last:border-0">
                  <div className="w-2 h-2 bg-purple-600 rounded-full mt-2"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{atividade.titulo}</p>
                    <p className="text-xs text-gray-500">{atividade.cliente || 'Sem cliente'}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {atividade.responsavel} • {format(new Date(atividade.updated_at), 'dd/MM/yyyy', { locale: ptBR })}
                    </p>
                  </div>
                </div>
              ))}
              {atividades.length === 0 && (
                <p className="text-sm text-gray-500 text-center py-8">Nenhuma atividade recente</p>
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Próximos Vencimentos</h3>
            <div className="space-y-4">
              {vencimentos.map((vencimento, idx) => (
                <div key={idx} className="flex items-start gap-3 pb-4 border-b border-gray-100 last:border-0">
                  <div className="w-2 h-2 bg-orange-600 rounded-full mt-2"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{vencimento.tipo}</p>
                    <p className="text-xs text-gray-500">{vencimento.cliente}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {vencimento.responsavel || 'Não atribuído'} • {format(new Date(vencimento.vencimento), 'dd/MM/yyyy', { locale: ptBR })}
                    </p>
                  </div>
                </div>
              ))}
              {vencimentos.length === 0 && (
                <p className="text-sm text-gray-500 text-center py-8">Nenhum vencimento próximo</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
