import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import PedidosList from './pages/PedidosList';
import NovoPedido from './pages/NovoPedido';
import DetalhesPedido from './pages/DetalhesPedido';
import ClientesList from './pages/ClientesList';
import NovoCliente from './pages/NovoCliente';
import TiposPaoList from './pages/TiposPaoList';
import NovoTipoPao from './pages/NovoTipoPao';
import EditarPedido from './pages/EditarPedido';
import EditarCliente from './pages/EditarCliente';
import EditarTipoPao from './pages/EditarTipoPao';

// Configuração do React Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutos
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <Layout>
          <Routes>
            {/* Dashboard */}
            <Route path="/" element={<Dashboard />} />
            
            {/* Pedidos */}
            <Route path="/pedidos" element={<PedidosList />} />
            <Route path="/pedidos/novo" element={<NovoPedido />} />
            <Route path="/pedidos/:id" element={<DetalhesPedido />} />
            <Route path="/pedidos/:id/editar" element={<EditarPedido />} />
            
            {/* Clientes */}
            <Route path="/clientes" element={<ClientesList />} />
            <Route path="/clientes/novo" element={<NovoCliente />} />
            <Route path="/clientes/:id/editar" element={<EditarCliente />} />
            
            {/* Tipos de Pão */}
            <Route path="/tipos-pao" element={<TiposPaoList />} />
            <Route path="/tipos-pao/novo" element={<NovoTipoPao />} />
            <Route path="/tipos-pao/:id/editar" element={<EditarTipoPao />} />
          </Routes>
        </Layout>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
