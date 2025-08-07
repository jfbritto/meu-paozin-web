import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  PlusIcon, 
  MagnifyingGlassIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  FunnelIcon,
  ShoppingBagIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { pedidosService, clientesService, tiposPaoService } from '../services/api';
import { Pedido, PedidoFilters, StatusPedidoEnum } from '../types';
import { showSuccess, showError, showDeleteConfirm, showLoading, closeLoading } from '../utils/sweetAlert';
import { getAllStatus } from '../utils/statusPedido';

// Hook para debounce
const useDebounce = (value: any, delay: number) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  React.useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

export default function PedidosList() {
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState<PedidoFilters>({});
  const [searchTerm, setSearchTerm] = useState('');
  
  // Debounce para a busca
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  // Queries para dados
  const { data: pedidosData, isLoading, error } = useQuery({
    queryKey: ['pedidos', filters, debouncedSearchTerm],
    queryFn: async () => {
      try {
        const response = await pedidosService.getAll({
          ...filters,
          search: debouncedSearchTerm || undefined,
        });
        
        // Se a API retorna um array direto, convertemos para o formato esperado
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
      } catch (error) {
        console.error('Erro ao buscar pedidos:', error);
        throw error;
      }
    },
  });

  const { data: clientes } = useQuery({
    queryKey: ['clientes-ativos'],
    queryFn: async () => {
      const response = await clientesService.getAtivos();
      return response.data;
    },
  });

  const { data: tiposPao } = useQuery({
    queryKey: ['tipos-pao-ativos'],
    queryFn: async () => {
      const response = await tiposPaoService.getAtivos();
      return response.data;
    },
  });

  // Status fixos
  const status = getAllStatus();

  // Função para fazer JOIN dos dados no frontend
  const enrichPedidosWithRelations = (pedidos: any[], clientes: any[], tiposPao: any[], status: any[]) => {
    return pedidos.map(pedido => {
      // Encontrar a configuração do status baseado no valor do pedido
      const statusConfig = status?.find(s => s.value === pedido.status);
      
      return {
        ...pedido,
        cliente: clientes?.find(c => c.id === pedido.clienteId) || null,
        tipoPao: tiposPao?.find(t => t.id === pedido.tipoPaoId) || null,
        status: statusConfig || null,
      };
    });
  };

  // Processar pedidos com relacionamentos
  const pedidosEnriquecidos = React.useMemo(() => {
    if (!pedidosData?.data || !clientes || !tiposPao || !status) {
      return [];
    }
    return enrichPedidosWithRelations(pedidosData.data, clientes, tiposPao, status);
  }, [pedidosData?.data, clientes, tiposPao, status]);

  const formatCurrency = (value: number) => {
    const numValue = Number(value) || 0;
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(numValue);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Data não informada';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Data inválida';
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const handleFilterChange = (key: keyof PedidoFilters, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  const clearFilters = () => {
    setFilters({});
    setSearchTerm('');
  };

  // Mutation para atualizar status do pedido
  const updateStatusMutation = useMutation({
    mutationFn: async ({ pedidoId, status }: { pedidoId: number; status: StatusPedidoEnum }) => {
      showLoading('Atualizando status...');
      const response = await pedidosService.update(pedidoId, { status });
      closeLoading();
      return response.data;
    },
    onSuccess: () => {
      // Invalidar queries relacionadas aos pedidos
      queryClient.invalidateQueries({ queryKey: ['pedidos'] });
      queryClient.invalidateQueries({ queryKey: ['pedidos-recentes'] });
      queryClient.invalidateQueries({ queryKey: ['pedidos-dashboard'] });
      
      showSuccess('Status atualizado!', 'O status do pedido foi alterado com sucesso.');
    },
    onError: (error: any) => {
      closeLoading();
      console.error('Erro ao atualizar status do pedido:', error);
      const errorMessage = error?.response?.data?.message || 'Erro ao atualizar status. Tente novamente.';
      showError('Erro ao atualizar status', errorMessage);
    },
  });

  const handleStatusChange = (pedidoId: number, status: StatusPedidoEnum) => {
    updateStatusMutation.mutate({ pedidoId, status });
  };

  // Mutation para deletar pedido
  const deletePedidoMutation = useMutation({
    mutationFn: async (pedidoId: number) => {
      showLoading('Excluindo pedido...');
      const response = await pedidosService.delete(pedidoId);
      closeLoading();
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pedidos'] });
      queryClient.invalidateQueries({ queryKey: ['pedidos-recentes'] });
      queryClient.invalidateQueries({ queryKey: ['pedidos-dashboard'] });
      showSuccess('Pedido excluído!', 'O pedido foi removido do sistema com sucesso.');
    },
    onError: (error: any) => {
      closeLoading();
      console.error('Erro ao deletar pedido:', error);
      const errorMessage = error?.response?.data?.message || 'Erro ao excluir pedido. Tente novamente.';
      showError('Erro ao excluir pedido', errorMessage);
    },
  });

  const handleDeletePedido = async (pedidoId: number, clienteNome: string) => {
    const result = await showDeleteConfirm(`pedido do cliente "${clienteNome}"`);
    if (result.isConfirmed) {
      deletePedidoMutation.mutate(pedidoId);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="sm:flex sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pedidos</h1>
          <p className="mt-1 text-sm text-gray-500">
            Gerencie todos os pedidos da padaria
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <Link
            to="/pedidos/novo"
            className="inline-flex items-center rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <PlusIcon className="-ml-0.5 mr-1.5 h-5 w-5" />
            Novo Pedido
          </Link>
        </div>
      </div>

      {/* Filtros */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">
            <FunnelIcon className="inline h-5 w-5 mr-2" />
            Filtros
          </h3>
          
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Busca */}
            <div>
              <label htmlFor="search" className="block text-sm font-medium text-gray-700">
                Buscar
              </label>
              <div className="mt-1 relative">
                <input
                  type="text"
                  id="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                  placeholder="Buscar por cliente..."
                />
                <MagnifyingGlassIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              </div>
            </div>

            {/* Status */}
            <div>
              <label htmlFor="status" className="block text-sm font-medium text-gray-700">
                Status
              </label>
              <select
                id="status"
                value={filters.status || ''}
                onChange={(e) => handleFilterChange('status', e.target.value ? e.target.value as StatusPedidoEnum : undefined)}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              >
                <option value="">Todos os status</option>
                {status?.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Cliente */}
            <div>
              <label htmlFor="cliente" className="block text-sm font-medium text-gray-700">
                Cliente
              </label>
              <select
                id="cliente"
                value={filters.clienteId || ''}
                onChange={(e) => handleFilterChange('clienteId', e.target.value ? Number(e.target.value) : undefined)}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              >
                <option value="">Todos os clientes</option>
                {clientes?.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nome}
                  </option>
                ))}
              </select>
            </div>

            {/* Tipo de Pão */}
            <div>
              <label htmlFor="tipoPao" className="block text-sm font-medium text-gray-700">
                Tipo de Pão
              </label>
              <select
                id="tipoPao"
                value={filters.tipoPaoId || ''}
                onChange={(e) => handleFilterChange('tipoPaoId', e.target.value ? Number(e.target.value) : undefined)}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              >
                <option value="">Todos os tipos</option>
                {tiposPao?.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.nome}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Botões de ação dos filtros */}
          <div className="mt-4 flex justify-end space-x-3">
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              Limpar Filtros
            </button>
          </div>
        </div>
      </div>

      {/* Tabela de Pedidos */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          {isLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-2 text-sm text-gray-500">Carregando pedidos...</p>
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <ExclamationTriangleIcon className="mx-auto h-12 w-12 text-red-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">Erro ao carregar pedidos</h3>
              <p className="mt-1 text-sm text-gray-500">
                Ocorreu um erro ao carregar os pedidos. Tente novamente.
              </p>
              <div className="mt-6">
                <button
                  onClick={() => window.location.reload()}
                  className="inline-flex items-center rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500"
                >
                  Tentar novamente
                </button>
              </div>
            </div>
          ) : pedidosEnriquecidos && pedidosEnriquecidos.length > 0 ? (
            <div className="overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Cliente
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Produto
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Quantidade
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Valor
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Data
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {pedidosEnriquecidos.map((pedido) => (
                    <tr key={pedido.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {pedido.cliente?.nome || 'Cliente não encontrado'}
                        </div>
                        <div className="text-sm text-gray-500">
                          {pedido.cliente?.email || 'Email não informado'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {pedido.tipoPao?.nome || 'Tipo não encontrado'}
                        </div>
                        <div className="text-sm text-gray-500">
                          {formatCurrency((pedido.tipoPao as any)?.precoBase || (pedido.tipoPao as any)?.preco || 0)}/un
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {pedido.quantidade || 0}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="space-y-2">
                          {/* Status atual com cor */}
                          <div className="flex items-center space-x-2">
                            <span
                              className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium"
                              style={{ 
                                backgroundColor: `${pedido.status?.color || '#6B7280'}20`,
                                color: pedido.status?.color || '#6B7280'
                              }}
                            >
                              {pedido.status?.label || 'Status não encontrado'}
                            </span>
                          </div>
                          
                          {/* Seletor para alterar status */}
                          {status && status.length > 0 && (
                            <div className="flex items-center space-x-2">
                              <select
                                value={pedido.status?.value || ''}
                                onChange={(e) => handleStatusChange(pedido.id, e.target.value as StatusPedidoEnum)}
                                disabled={updateStatusMutation.isPending}
                                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm disabled:opacity-50"
                                style={{
                                  borderColor: pedido.status?.color || '#6B7280',
                                  backgroundColor: `${pedido.status?.color || '#6B7280'}10`
                                }}
                              >
                                <option value="">Alterar status...</option>
                                {status.map((statusOption) => (
                                  <option key={statusOption.value} value={statusOption.value}>
                                    {statusOption.label}
                                  </option>
                                ))}
                              </select>
                              {updateStatusMutation.isPending && (
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-indigo-600"></div>
                              )}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {formatCurrency((pedido as any).precoTotal || pedido.valorTotal || 0)}
                      </td>
                                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {formatDate(pedido.dataPedido || pedido.createdAt || pedido.dataCriacao || '')}
                        </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end space-x-2">
                          <Link
                            to={`/pedidos/${pedido.id}`}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            <EyeIcon className="h-4 w-4" />
                          </Link>
                          <Link
                            to={`/pedidos/${pedido.id}/editar`}
                            className="text-green-600 hover:text-green-900"
                          >
                            <PencilIcon className="h-4 w-4" />
                          </Link>
                          <button
                            onClick={() => handleDeletePedido(pedido.id, pedido.cliente?.nome || 'Cliente não encontrado')}
                            disabled={deletePedidoMutation.isPending}
                            className="text-red-600 hover:text-red-900 disabled:opacity-50"
                            title="Excluir pedido"
                          >
                            {deletePedidoMutation.isPending ? (
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600"></div>
                            ) : (
                              <TrashIcon className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <ShoppingBagIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhum pedido encontrado</h3>
              <p className="mt-1 text-sm text-gray-500">
                Não há pedidos que correspondam aos filtros aplicados.
              </p>
              <div className="mt-6">
                <Link
                  to="/pedidos/novo"
                  className="inline-flex items-center rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500"
                >
                  <PlusIcon className="-ml-0.5 mr-1.5 h-5 w-5" />
                  Criar primeiro pedido
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
} 