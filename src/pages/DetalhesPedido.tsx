import React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { 
  ArrowLeftIcon,
  PencilIcon,
  TrashIcon,
  UserIcon,
  TagIcon,
  CalendarIcon,
  CurrencyDollarIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { BreadIcon } from '../components/icons';
import { pedidosService } from '../services/api';
import { Pedido, StatusPedidoEnum } from '../types';
import { getStatusConfig } from '../utils/statusPedido';

export default function DetalhesPedido() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const pedidoId = Number(id);

  const { data: pedido, isLoading, error } = useQuery({
    queryKey: ['pedido', pedidoId],
    queryFn: async () => {
      const response = await pedidosService.getById(pedidoId);
      return response.data;
    },
    enabled: !!pedidoId,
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
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-sm text-gray-500">Carregando pedido...</p>
        </div>
      </div>
    );
  }

  if (error || !pedido) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12">
          <div className="mx-auto h-12 w-12 text-red-400">
            <ExclamationTriangleIcon className="h-12 w-12" />
          </div>
          <h3 className="mt-2 text-sm font-medium text-gray-900">Erro ao carregar pedido</h3>
          <p className="mt-1 text-sm text-gray-500">
            Não foi possível carregar os detalhes do pedido.
          </p>
          <div className="mt-6">
            <button
              onClick={() => navigate('/pedidos')}
              className="inline-flex items-center rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500"
            >
              <ArrowLeftIcon className="-ml-0.5 mr-1.5 h-5 w-5" />
              Voltar para Pedidos
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="sm:flex sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center">
            <button
              onClick={() => navigate('/pedidos')}
              className="mr-4 p-2 text-gray-400 hover:text-gray-600"
            >
              <ArrowLeftIcon className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Pedido #{pedido.id}</h1>
              <p className="mt-1 text-sm text-gray-500">
                Detalhes completos do pedido
              </p>
            </div>
          </div>
        </div>
        <div className="mt-4 sm:mt-0 flex space-x-3">
          <button
            onClick={() => navigate(`/pedidos/${pedido.id}/editar`)}
            className="inline-flex items-center rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500"
          >
            <PencilIcon className="-ml-0.5 mr-1.5 h-5 w-5" />
            Editar
          </button>
          <button
            onClick={() => {
              if (window.confirm('Tem certeza que deseja excluir este pedido?')) {
                // Implementar exclusão
              }
            }}
            className="inline-flex items-center rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-500"
          >
            <TrashIcon className="-ml-0.5 mr-1.5 h-5 w-5" />
            Excluir
          </button>
        </div>
      </div>

      {/* Informações do Pedido */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg font-medium leading-6 text-gray-900 mb-6">
            Informações do Pedido
          </h3>
          
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {/* Status */}
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <TagIcon className="h-6 w-6 text-gray-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Status</p>
                <div className="flex items-center mt-1">
                  <span
                    className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium"
                    style={{ 
                      backgroundColor: `${getStatusConfig(pedido.status as StatusPedidoEnum).color}20`,
                      color: getStatusConfig(pedido.status as StatusPedidoEnum).color
                    }}
                  >
                    {getStatusConfig(pedido.status as StatusPedidoEnum).label}
                  </span>
                </div>
              </div>
            </div>

            {/* Data de Criação */}
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <CalendarIcon className="h-6 w-6 text-gray-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Data de Criação</p>
                <p className="text-sm text-gray-900">{formatDate(pedido.createdAt)}</p>
              </div>
            </div>

            {/* Quantidade */}
            <div className="flex items-center">
              <div className="flex-shrink-0">
                                          <BreadIcon className="h-6 w-6 text-gray-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Quantidade</p>
                <p className="text-sm text-gray-900">{pedido.quantidade} unidades</p>
              </div>
            </div>

            {/* Valor Total */}
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <CurrencyDollarIcon className="h-6 w-6 text-gray-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Valor Total</p>
                                        <p className="text-sm font-semibold text-gray-900">{formatCurrency((pedido as any).precoTotal || pedido.valorTotal || 0)}</p>
              </div>
            </div>
          </div>

          {/* Observações */}
          {pedido.observacoes && (
            <div className="mt-6">
              <p className="text-sm font-medium text-gray-500">Observações</p>
              <p className="mt-1 text-sm text-gray-900 bg-gray-50 p-3 rounded-md">
                {pedido.observacoes}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Informações do Cliente */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg font-medium leading-6 text-gray-900 mb-6">
            <UserIcon className="inline h-5 w-5 mr-2" />
            Informações do Cliente
          </h3>
          
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <p className="text-sm font-medium text-gray-500">Nome</p>
                                      <p className="text-sm text-gray-900">{pedido.cliente?.nome || 'Cliente não encontrado'}</p>
            </div>
            
            <div>
              <p className="text-sm font-medium text-gray-500">Email</p>
              <p className="text-sm text-gray-900">{pedido.cliente?.email || 'Email não informado'}</p>
            </div>
            
            {pedido.cliente?.telefone && (
              <div>
                <p className="text-sm font-medium text-gray-500">Telefone</p>
                <p className="text-sm text-gray-900">{pedido.cliente.telefone}</p>
              </div>
            )}
            
            {pedido.cliente?.endereco && (
              <div>
                <p className="text-sm font-medium text-gray-500">Endereço</p>
                <p className="text-sm text-gray-900">{pedido.cliente.endereco}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Informações do Produto */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg font-medium leading-6 text-gray-900 mb-6">
            <BreadIcon className="inline h-5 w-5 mr-2" />
            Informações do Produto
          </h3>
          
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <p className="text-sm font-medium text-gray-500">Tipo de Pão</p>
                                      <p className="text-sm text-gray-900">{pedido.tipoPao?.nome || 'Tipo não encontrado'}</p>
            </div>
            
            <div>
              <p className="text-sm font-medium text-gray-500">Preço Unitário</p>
              <p className="text-sm text-gray-900">{formatCurrency((pedido.tipoPao as any).precoBase || (pedido.tipoPao as any).preco || 0)}</p>
            </div>
            
            {pedido.tipoPao.descricao && (
              <div className="sm:col-span-2">
                <p className="text-sm font-medium text-gray-500">Descrição</p>
                <p className="text-sm text-gray-900">{pedido.tipoPao.descricao}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Histórico de Atualizações */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg font-medium leading-6 text-gray-900 mb-6">
            Histórico de Atualizações
          </h3>
          
          <div className="space-y-4">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                  <CalendarIcon className="h-4 w-4 text-blue-600" />
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-900">Pedido criado</p>
                <p className="text-sm text-gray-500">{formatDate(pedido.createdAt)}</p>
              </div>
            </div>
            
            {pedido.updatedAt !== pedido.createdAt && (
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center">
                    <PencilIcon className="h-4 w-4 text-green-600" />
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-900">Pedido atualizado</p>
                  <p className="text-sm text-gray-500">{formatDate(pedido.updatedAt)}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
} 