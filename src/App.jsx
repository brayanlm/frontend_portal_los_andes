import { Routes, Route, Navigate } from 'react-router-dom'
import PrivateRoute from './components/layout/PrivateRoute.jsx'
import Header from './components/layout/Header.jsx'

import LoginPage from './pages/LoginPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import SolicitudesPage from './pages/SolicitudesPage.jsx'
import NuevaSolicitudPage from './pages/NuevaSolicitudPage.jsx'
import CreditosPage from './pages/CreditosPage.jsx'
import CreditDetailPage from './pages/CreditDetailPage.jsx'
import ClientesPage from './pages/ClientesPage.jsx'
import ClienteDetailPage from './pages/ClienteDetailPage.jsx'
import EvaluacionPage from './pages/EvaluacionPage.jsx'
import ReportesPage from './pages/ReportesPage.jsx'
import CarteraPage from './pages/CarteraPage.jsx'
import CobranzaPage from './pages/CobranzaPage.jsx'
import FichaClientePage from './pages/FichaClientePage.jsx'

function PrivateLayout({ children }) {
  return (
    <PrivateRoute>
      <Header />
      <main className="cm-main">
        <div className="cm-container">{children}</div>
      </main>
    </PrivateRoute>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route path="/inicio" element={<PrivateLayout><DashboardPage /></PrivateLayout>} />
      <Route path="/solicitudes" element={<PrivateLayout><SolicitudesPage /></PrivateLayout>} />
      <Route path="/solicitudes/nueva" element={<PrivateLayout><NuevaSolicitudPage /></PrivateLayout>} />
      <Route path="/creditos" element={<PrivateLayout><CreditosPage /></PrivateLayout>} />
      <Route path="/creditos/:id" element={<PrivateLayout><CreditDetailPage /></PrivateLayout>} />
      <Route path="/clientes" element={<PrivateLayout><ClientesPage /></PrivateLayout>} />
      <Route path="/clientes/:id" element={<PrivateLayout><ClienteDetailPage /></PrivateLayout>} />
      <Route path="/evaluacion" element={<PrivateLayout><EvaluacionPage /></PrivateLayout>} />
      <Route path="/reportes" element={<PrivateLayout><ReportesPage /></PrivateLayout>} />
      <Route path="/cartera" element={<PrivateLayout><CarteraPage /></PrivateLayout>} />
      <Route path="/cobranza" element={<PrivateLayout><CobranzaPage /></PrivateLayout>} />
      <Route path="/ficha-cliente/:clienteId" element={<PrivateLayout><FichaClientePage /></PrivateLayout>} />

      <Route path="/" element={<Navigate to="/inicio" replace />} />
      <Route path="*" element={<Navigate to="/inicio" replace />} />
    </Routes>
  )
}
