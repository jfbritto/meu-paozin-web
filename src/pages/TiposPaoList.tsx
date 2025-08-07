import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  PlusIcon, 
  MagnifyingGlassIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  CurrencyDollarIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { BreadIcon } from '../components/icons';
import { tiposPaoService } from '../services/api';
import { TipoPao, TipoPaoFilters } from '../types';
import { showSuccess, showError, showDeleteConfirm, showConfirm, showLoading, closeLoading } from '../utils/sweetAlert';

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

export default function TiposPaoList() {
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState<TipoPaoFilters>({});
  const [searchTerm, setSearchTerm] = useState('');
  
  // Debounce para a busca
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  // Query para tipos de pão
  const { data: tiposPaoData, isLoading, error } = useQuery({
    queryKey: ['tipos-pao', filters, debouncedSearchTerm],
    queryFn: async () => {
      try {
        const response = await tiposPaoService.getAll({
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
        console.error('Erro ao buscar tipos de pão:', error);
        throw error;
      }
    },
  });

  // Mutation para toggle ativo/inativo
  const toggleMutation = useMutation({
    mutationFn: async (id: number) => {
      showLoading('Alterando status...');
      const response = await tiposPaoService.toggle(id);
      closeLoading();
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tipos-pao'] });
      showSuccess('Status alterado!', 'O status do tipo de pão foi alterado com sucesso.');
    },
    onError: (error: any) => {
      closeLoading();
      console.error('Erro ao alterar status:', error);
      const errorMessage = error?.response?.data?.message || 'Erro ao alterar status. Tente novamente.';
      showError('Erro ao alterar status', errorMessage);
    },
  });

  // Mutation para deletar
  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      showLoading('Excluindo tipo de pão...');
      await tiposPaoService.delete(id);
      closeLoading();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tipos-pao'] });
      showSuccess('Tipo de pão excluído!', 'O tipo de pão foi removido do sistema com sucesso.');
    },
    onError: (error: any) => {
      closeLoading();
      console.error('Erro ao deletar tipo de pão:', error);
      if (error.response?.status === 409) {
        showError('Erro ao excluir tipo de pão', 'Não é possível excluir este tipo de pão pois ele possui pedidos associados.');
      } else {
        const errorMessage = error?.response?.data?.message || 'Erro ao excluir tipo de pão. Tente novamente.';
        showError('Erro ao excluir tipo de pão', errorMessage);
      }
    },
  });

  const formatCurrency = (value: number) => {
    const numValue = Number(value) || 0;
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(numValue);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const handleFilterChange = (key: keyof TipoPaoFilters, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  const clearFilters = () => {
    setFilters({});
    setSearchTerm('');
  };

  const handleToggle = async (id: number) => {
    const result = await showConfirm(
      'Alterar Status',
      'Tem certeza que deseja alterar o status deste tipo de pão?'
    );
    if (result.isConfirmed) {
      toggleMutation.mutate(id);
    }
  };

  const handleDelete = async (id: number) => {
    const result = await showDeleteConfirm('este tipo de pão');
    if (result.isConfirmed) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="sm:flex sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tipos de Pão</h1>
          <p className="mt-1 text-sm text-gray-500">
            Gerencie o catálogo de produtos da padaria
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <Link
            to="/tipos-pao/novo"
            className="inline-flex items-center rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <PlusIcon className="-ml-0.5 mr-1.5 h-5 w-5" />
            Novo Tipo de Pão
          </Link>
        </div>
      </div>

      {/* Filtros */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">
            Filtros
          </h3>
          
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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
                  placeholder="Buscar por nome..."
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
                value={filters.ativo === undefined ? '' : filters.ativo ? 'true' : 'false'}
                onChange={(e) => handleFilterChange('ativo', e.target.value === '' ? undefined : e.target.value === 'true')}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              >
                <option value="">Todos</option>
                <option value="true">Ativos</option>
                <option value="false">Inativos</option>
              </select>
            </div>

            {/* Botões de ação dos filtros */}
            <div className="flex items-end">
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
      </div>

      {/* Tabela de Tipos de Pão */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          {isLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-2 text-sm text-gray-500">Carregando tipos de pão...</p>
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <ExclamationTriangleIcon className="mx-auto h-12 w-12 text-red-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">Erro ao carregar tipos de pão</h3>
              <p className="mt-1 text-sm text-gray-500">
                Ocorreu um erro ao carregar os tipos de pão. Tente novamente.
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
          ) : tiposPaoData?.data && tiposPaoData.data.length > 0 ? (
            <div className="overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Produto
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Preço
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Data de Cadastro
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {tiposPaoData.data.map((tipo) => (
                    <tr key={tipo.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <div className="h-10 w-10 rounded-full bg-yellow-100 flex items-center justify-center">
                              <BreadIcon className="h-6 w-6 text-yellow-600" />
                            </div>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {tipo.nome}
                            </div>
                            {tipo.descricao && (
                              <div className="text-sm text-gray-500">
                                {tipo.descricao}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <CurrencyDollarIcon className="h-4 w-4 text-gray-400 mr-1" />
                          <span className="text-sm font-medium text-gray-900">
                            {formatCurrency((tipo as any).precoBase || (tipo as any).preco || 0)}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={() => handleToggle(tipo.id)}
                          disabled={toggleMutation.isPending}
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium cursor-pointer ${
                            tipo.ativo !== false
                              ? 'bg-green-100 text-green-800 hover:bg-green-200'
                              : 'bg-red-100 text-red-800 hover:bg-red-200'
                          }`}
                        >
                          {toggleMutation.isPending ? '...' : tipo.ativo !== false ? 'Ativo' : 'Inativo'}
                        </button>
                      </td>
                                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {formatDate(tipo.createdAt || tipo.dataCriacao || '')}
                        </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end space-x-2">
                          <Link
                            to={`/tipos-pao/${tipo.id}`}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            <EyeIcon className="h-4 w-4" />
                          </Link>
                          <Link
                            to={`/tipos-pao/${tipo.id}/editar`}
                            className="text-green-600 hover:text-green-900"
                          >
                            <PencilIcon className="h-4 w-4" />
                          </Link>
                          <button
                            onClick={() => handleDelete(tipo.id)}
                            disabled={deleteMutation.isPending}
                            className="text-red-600 hover:text-red-900 disabled:opacity-50"
                          >
                            <TrashIcon className="h-4 w-4" />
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
              <BreadIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhum tipo de pão encontrado</h3>
              <p className="mt-1 text-sm text-gray-500">
                Não há tipos de pão que correspondam aos filtros aplicados.
              </p>
              <div className="mt-6">
                <Link
                  to="/tipos-pao/novo"
                  className="inline-flex items-center rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500"
                >
                  <PlusIcon className="-ml-0.5 mr-1.5 h-5 w-5" />
                  Criar primeiro tipo de pão
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
} 