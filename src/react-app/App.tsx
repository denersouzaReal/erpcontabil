import { BrowserRouter as Router, Routes, Route } from "react-router";
import Sidebar from "@/react-app/components/Sidebar";
import Dashboard from "@/react-app/pages/Dashboard";
import Agenda from "@/react-app/pages/Agenda";
import Tarefas from "@/react-app/pages/Tarefas";
import Obrigacoes from "@/react-app/pages/Obrigacoes";
import Clientes from "@/react-app/pages/Clientes";
import Relatorios from "@/react-app/pages/Relatorios";
import Configuracoes from "@/react-app/pages/Configuracoes";

export default function App() {
  return (
    <Router>
      <div className="flex">
        <Sidebar />
        <div className="flex-1">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/agenda" element={<Agenda />} />
            <Route path="/tarefas" element={<Tarefas />} />
            <Route path="/obrigacoes" element={<Obrigacoes />} />
            <Route path="/clientes" element={<Clientes />} />
            <Route path="/relatorios" element={<Relatorios />} />
            <Route path="/configuracoes" element={<Configuracoes />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}
