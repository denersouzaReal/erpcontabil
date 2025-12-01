import { Link, useLocation } from 'react-router';
import { Calendar, List, Users, ClipboardList, FileText, Settings } from 'lucide-react';

export default function Sidebar() {
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  const menuItems = [
    { path: '/', icon: List, label: 'Dashboard' },
    { path: '/agenda', icon: Calendar, label: 'Agenda' },
    { path: '/tarefas', icon: ClipboardList, label: 'Tarefas' },
    { path: '/obrigacoes', icon: FileText, label: 'Obrigações' },
    { path: '/clientes', icon: Users, label: 'Clientes' },
    { path: '/relatorios', icon: FileText, label: 'Relatórios' },
    { path: '/configuracoes', icon: Settings, label: 'Configurações' },
  ];

  return (
    <div className="w-64 bg-gradient-to-b from-black to-gray-900 h-screen fixed left-0 top-0 flex flex-col border-r border-purple-900/30">
      {/* Logo */}
      <div className="p-6 border-b border-purple-900/30">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-purple-600 to-purple-800 rounded-lg flex items-center justify-center shadow-lg shadow-purple-500/50">
            <span className="text-white font-bold text-xl">L</span>
          </div>
          <div>
            <h1 className="text-white text-xl font-bold">LED</h1>
            <p className="text-gray-400 text-xs">ERP</p>
          </div>
        </div>
      </div>

      {/* Menu Items */}
      <nav className="flex-1 p-4 space-y-1">
        <div className="mb-4">
          <p className="text-gray-500 text-xs uppercase tracking-wider px-4 mb-2">Módulos</p>
        </div>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);
          
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                active
                  ? 'bg-gradient-to-r from-purple-600 to-purple-700 text-white shadow-lg shadow-purple-500/30'
                  : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom Logo */}
      <div className="p-6 border-t border-purple-900/30">
        <div className="flex items-center gap-2 opacity-60">
          <div className="w-8 h-8 bg-gradient-to-br from-purple-600 to-purple-800 rounded flex items-center justify-center">
            <span className="text-white font-bold text-sm">L</span>
          </div>
          <span className="text-white text-sm font-semibold">LED ERP</span>
        </div>
      </div>
    </div>
  );
}
