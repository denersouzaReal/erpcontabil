import { Search, Bell, Home } from 'lucide-react';

interface TopbarProps {
  title?: string;
}

export default function Topbar({ title = 'Dashboard Geral' }: TopbarProps) {
  return (
    <div className="h-16 bg-gray-50 border-b border-gray-200 fixed top-0 left-64 right-0 z-10 flex items-center justify-between px-8">
      {/* Logo and Search */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-purple-800 rounded flex items-center justify-center">
            <span className="text-white font-bold">L</span>
          </div>
          <div>
            <h2 className="text-sm font-bold text-gray-900">LED</h2>
            <p className="text-xs text-gray-500">ERP</p>
          </div>
        </div>
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Pesquisar por funções"
            className="pl-10 pr-4 py-2 w-80 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-4">
        <button className="relative p-2 hover:bg-gray-100 rounded-lg transition">
          <Bell className="w-5 h-5 text-gray-600" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-purple-600 rounded-full"></span>
        </button>
        
        <button className="p-2 hover:bg-gray-100 rounded-lg transition">
          <Home className="w-5 h-5 text-gray-600" />
        </button>

        <div className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg">
          <span className="text-sm text-gray-700">{title}</span>
        </div>
      </div>
    </div>
  );
}
