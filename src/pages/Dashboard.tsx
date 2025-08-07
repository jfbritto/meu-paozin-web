import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  ShoppingBagIcon, 
  UsersIcon, 
  CurrencyDollarIcon,
  CalendarIcon,
  ClockIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { BreadIcon } from '../components/icons';
import { pedidosService, clientesService, tiposPaoService } from '../services/api';
import { DashboardStats, Pedido, StatusPedidoEnum } from '../types';
import { showSuccessToast } from '../utils/sweetAlert';
import { getStatusConfig } from '../utils/statusPedido';

const statsCards = [
  { name: 'Total de Pedidos', icon: ShoppingBagIcon, color: 'bg-blue-500' },
  { name: 'Total de Clientes', icon: UsersIcon, color: 'bg-green-500' },
  { name: 'Tipos de Pão', icon: BreadIcon, color: 'bg-yellow-500' },
  { name: 'Pedidos Hoje', icon: CalendarIcon, color: 'bg-purple-500' },
];

export default function Dashboard() {
  // Mostrar toast de boas-vindas na primeira visita
  React.useEffect(() => {
    const hasVisited = localStorage.getItem('dashboard-visited');
    if (!hasVisited) {
      showSuccessToast('Bem-vindo ao Meu Pãozin! 🍞');
      localStorage.setItem('dashboard-visited', 'true');
    }
  }, []);

  // Queries para dados
  const { data: pedidos, isLoading: pedidosLoading } = useQuery({
    queryKey: ['pedidos-dashboard'],
    queryFn: async () => {
      const response = await pedidosService.getAll();
      if (Array.isArray(response.data)) {
        return {
          data: response.data,
          total: response.data.length,
          page: 1,
          limit: response.data.length,
          totalPages: 1
        };
      }
      return response.data;
    },
  });

  const { data: clientes, isLoading: clientesLoading } = useQuery({
    queryKey: ['clientes-dashboard'],
    queryFn: async () => {
      const response = await clientesService.getAll();
      if (Array.isArray(response.data)) {
        return {
          data: response.data,
          total: response.data.length,
          page: 1,
          limit: response.data.length,
          totalPages: 1
        };
      }
      return response.data;
    },
  });

  const { data: tiposPao, isLoading: tiposPaoLoading } = useQuery({
    queryKey: ['tipos-pao-dashboard'],
    queryFn: async () => {
      const response = await tiposPaoService.getAll();
      if (Array.isArray(response.data)) {
        return {
          data: response.data,
          total: response.data.length,
          page: 1,
          limit: response.data.length,
          totalPages: 1
        };
      }
      return response.data;
    },
  });

  // Query para pedidos recentes
  const { data: pedidosRecentes, isLoading: pedidosRecentesLoading, error: pedidosRecentesError } = useQuery({
    queryKey: ['pedidos-recentes'],
    queryFn: async () => {
      const response = await pedidosService.getRecentes();
      return response.data;
    },
    staleTime: 2 * 60 * 1000, // 2 minutos
  });

  // Enriquecer pedidos recentes com dados de cliente e tipo de pão
  const pedidosRecentesEnriquecidos = React.useMemo(() => {
    if (!pedidosRecentes || !clientes?.data || !tiposPao?.data) {
      return [];
    }
    
    return (pedidosRecentes as Pedido[]).map(pedido => ({
      ...pedido,
      cliente: clientes.data.find(c => c.id === (pedido as any).clienteId) || null,
      tipoPao: tiposPao.data.find(t => t.id === (pedido as any).tipoPaoId) || null,
    }));
  }, [pedidosRecentes, clientes?.data, tiposPao?.data]);

  // Calcular estatísticas
  const stats = React.useMemo(() => {
    if (!pedidos?.data || !clientes?.data || !tiposPao?.data) {
      return {
        totalPedidos: 0,
        totalClientes: 0,
        totalTiposPao: 0,
        faturamentoTotal: 0,
        pedidosFinalizadosTotal: 0,
        pedidosHoje: 0,
        pedidosSemana: 0,
        pedidosMes: 0,
      };
    }

    // Calcular faturamento total (apenas pedidos finalizados)
    const faturamentoTotal = Array.from(pedidos.data)
      .filter(pedido => (pedido as any).status === 'FINALIZADO')
      .reduce((total: number, pedido: any) => {
        const valor = (pedido as any).precoTotal || pedido.valorTotal || 0;
        return total + Number(valor);
      }, 0);

    // Contador de pedidos finalizados
    const pedidosFinalizadosTotal = pedidos.data.filter(pedido => {
      const status = (pedido as any).status;
      return status === 'FINALIZADO';
    }).length;

    // Calcular pedidos por período (todos os pedidos, não apenas finalizados)
    const hoje = new Date();
    const inicioHoje = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
    const inicioSemana = new Date(hoje.getTime() - 7 * 24 * 60 * 60 * 1000);
    const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);

    const pedidosHoje = pedidos.data.filter(pedido => {
      const dataPedido = new Date((pedido as any).dataPedido || pedido.createdAt || '');
      return dataPedido >= inicioHoje;
    }).length;

    const pedidosSemana = pedidos.data.filter(pedido => {
      const dataPedido = new Date((pedido as any).dataPedido || pedido.createdAt || '');
      return dataPedido >= inicioSemana;
    }).length;

    const pedidosMes = pedidos.data.filter(pedido => {
      const dataPedido = new Date((pedido as any).dataPedido || pedido.createdAt || '');
      return dataPedido >= inicioMes;
    }).length;

    return {
      totalPedidos: pedidos.data.length,
      totalClientes: clientes.data.length,
      totalTiposPao: tiposPao.data.length,
      faturamentoTotal,
      pedidosFinalizadosTotal,
      pedidosHoje,
      pedidosSemana,
      pedidosMes,
    };
  }, [pedidos, clientes, tiposPao]);

  const statsLoading = pedidosLoading || clientesLoading || tiposPaoLoading;
  


  const formatCurrency = (value: number) => {
    const numValue = Number(value) || 0;
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(numValue);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Data não disponível';
    try {
      return new Date(dateString).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return 'Data inválida';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Visão geral do sistema de gestão da padaria
        </p>
      </div>

      {/* Cards de Estatísticas */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {statsCards.map((card, index) => {
          const value = stats ? 
            (card.name === 'Total de Pedidos' ? stats.totalPedidos :
             card.name === 'Total de Clientes' ? stats.totalClientes :
             card.name === 'Tipos de Pão' ? stats.totalTiposPao :
             stats.pedidosHoje) : 0;

          return (
            <div
              key={card.name}
              className="relative overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:px-6"
            >
              <dt>
                <div className={`absolute rounded-md p-3 ${card.color}`}>
                  <card.icon className="h-6 w-6 text-white" />
                </div>
                <p className="ml-16 truncate text-sm font-medium text-gray-500">
                  {card.name}
                </p>
              </dt>
              <dd className="ml-16 flex items-baseline">
                <p className="text-2xl font-semibold text-gray-900">
                  {statsLoading ? 'Carregando...' : (value || 0).toLocaleString('pt-BR')}
                </p>
              </dd>
            </div>
          );
        })}
      </div>

      {/* Gráficos e Métricas Adicionais */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Pedidos por Período */}
        <div className="rounded-lg bg-white shadow">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg font-medium leading-6 text-gray-900">
              Pedidos por Período
            </h3>
            <div className="mt-5">
              <dl className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                <div className="overflow-hidden rounded-lg bg-white px-4 py-5 sm:p-6">
                  <dt className="truncate text-sm font-medium text-gray-500">
                    Hoje
                  </dt>
                  <dd className="mt-1 text-3xl font-semibold tracking-tight text-gray-900">
                    {statsLoading ? '...' : (stats as DashboardStats)?.pedidosHoje || 0}
                  </dd>
                </div>
                <div className="overflow-hidden rounded-lg bg-white px-4 py-5 sm:p-6">
                  <dt className="truncate text-sm font-medium text-gray-500">
                    Esta Semana
                  </dt>
                  <dd className="mt-1 text-3xl font-semibold tracking-tight text-gray-900">
                    {statsLoading ? '...' : (stats as DashboardStats)?.pedidosSemana || 0}
                  </dd>
                </div>
                <div className="overflow-hidden rounded-lg bg-white px-4 py-5 sm:p-6">
                  <dt className="truncate text-sm font-medium text-gray-500">
                    Este Mês
                  </dt>
                  <dd className="mt-1 text-3xl font-semibold tracking-tight text-gray-900">
                    {statsLoading ? '...' : (stats as DashboardStats)?.pedidosMes || 0}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>

        {/* Resumo Financeiro */}
        <div className="rounded-lg bg-white shadow">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg font-medium leading-6 text-gray-900">
              Resumo Financeiro
            </h3>
            <div className="mt-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <CurrencyDollarIcon className="h-8 w-8 text-green-500" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Faturamento Total
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {statsLoading ? '...' : formatCurrency(stats?.faturamentoTotal || 0)}
                    </dd>
                    <dd className="text-sm text-gray-500">
                      {stats?.pedidosFinalizadosTotal || 0} pedidos finalizados
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Pedidos Recentes */}
      <div className="rounded-lg bg-white shadow">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg font-medium leading-6 text-gray-900">
            Pedidos Recentes
          </h3>
          <div className="mt-6 flow-root">
            {pedidosRecentesLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-2 text-sm text-gray-500">Carregando pedidos recentes...</p>
              </div>
            ) : pedidosRecentesError ? (
              <div className="text-center py-12">
                <ExclamationTriangleIcon className="mx-auto h-12 w-12 text-red-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">Erro ao carregar pedidos recentes</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Não foi possível carregar os pedidos recentes. Tente novamente.
                </p>
              </div>
            ) : pedidosRecentesEnriquecidos && (pedidosRecentesEnriquecidos as Pedido[]).length > 0 ? (
              <ul className="-my-5 divide-y divide-gray-200">
                {(pedidosRecentesEnriquecidos as Pedido[]).slice(0, 5).map((pedido: Pedido) => (
                  <li key={pedido.id} className="py-4">
                    <div className="flex items-center space-x-4">
                      <div className="flex-shrink-0">
                        <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                          <ShoppingBagIcon className="h-4 w-4 text-blue-600" />
                        </div>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-gray-900">
                          {pedido.cliente?.nome || 'Cliente não encontrado'}
                        </p>
                        <p className="truncate text-sm text-gray-500">
                          {pedido.tipoPao?.nome || 'Tipo não encontrado'} - {pedido.quantidade} un.
                        </p>
                      </div>
                      <div className="flex-shrink-0">
                        <div 
                          className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium"
                          style={{ 
                            backgroundColor: `${getStatusConfig(pedido.status as StatusPedidoEnum)?.color || '#6B7280'}20`,
                            color: getStatusConfig(pedido.status as StatusPedidoEnum)?.color || '#6B7280'
                          }}
                        >
                          {getStatusConfig(pedido.status as StatusPedidoEnum)?.label || 'Status não encontrado'}
                        </div>
                      </div>
                      <div className="flex-shrink-0 text-sm text-gray-500">
                        {formatCurrency((pedido as any).precoTotal || pedido.valorTotal || 0)}
                      </div>
                      <div className="flex-shrink-0 text-sm text-gray-500">
                        {formatDate(pedido.createdAt || '')}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="text-center py-12">
                <ClockIcon className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhum pedido recente</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Não há pedidos recentes para exibir.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
} 