import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Scenarios from './pages/Scenarios.jsx';
import NewSimulation from './pages/NewSimulation.jsx';
import ChatSimulator from './pages/ChatSimulator.jsx';
import EvaluationReport from './pages/EvaluationReport.jsx';
import History from './pages/History.jsx';
import Reports from './pages/Reports.jsx';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="scenarios" element={<Scenarios />} />
          <Route path="simulate/new" element={<NewSimulation />} />
          <Route path="simulate/:id" element={<ChatSimulator />} />
          <Route path="report/:id" element={<EvaluationReport />} />
          <Route path="history" element={<History />} />
          <Route path="reports" element={<Reports />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;