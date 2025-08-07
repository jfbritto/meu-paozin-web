import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  ArrowLeftIcon,
  CheckIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { pedidosService, clientesService, tiposPaoService } from '../services/api';
import { UpdatePedidoDto, StatusPedidoEnum } from '../types';
import { showSuccess, showError, showLoading, closeLoading } from '../utils/sweetAlert';
import { getAllStatus } from '../utils/statusPedido';

type FormData = {
  clienteId: number;
  tipoPaoId: number;
  status: StatusPedidoEnum;
  quantidade: number;
  observacoes: string;
};

export default function EditarPedido() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState<FormData>({
    clienteId: 0,
    tipoPaoId: 0,
    status: StatusPedidoEnum.REALIZADO,
    quantidade: 1,
    observacoes: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Query para buscar pedido existente
  const { data: pedido, isLoading: pedidoLoading, error: pedidoError } = useQuery({
    queryKey: ['pedido', id],
    queryFn: async () => {
      const response = await pedidosService.getById(Number(id));
      return response.data;
    },
    enabled: !!id,
  });

  // Queries para dados
  const { data: clientes, isLoading: clientesLoading } = useQuery({
    queryKey: ['clientes-ativos'],
    queryFn: async () => {
      const response = await clientesService.getAtivos();
      return response.data;
    },
  });

  const { data: tiposPao, isLoading: tiposPaoLoading } = useQuery({
    queryKey: ['tipos-pao-ativos'],
    queryFn: async () => {
      const response = await tiposPaoService.getAtivos();
      return response.data;
    },
  });

  // Status fixos
  const status = getAllStatus();

  // Preencher formulário quando pedido for carregado
  useEffect(() => {
    if (pedido) {
      setFormData({
        clienteId: (pedido as any).clienteId || 0,
        tipoPaoId: (pedido as any).tipoPaoId || 0,
        status: (pedido as any).status || StatusPedidoEnum.REALIZADO,
        quantidade: pedido.quantidade || 1,
        observacoes: pedido.observacoes || '',
      });
    }
  }, [pedido]);

  // Mutation para atualizar pedido
  const updatePedidoMutation = useMutation({
    mutationFn: async (data: UpdatePedidoDto) => {
      showLoading('Atualizando pedido...');
      const response = await pedidosService.update(Number(id), data);
      closeLoading();
      return response.data;
    },
    onSuccess: () => {
      // Invalidar queries relacionadas ao pedido
      queryClient.invalidateQueries({ queryKey: ['pedidos'] });
      queryClient.invalidateQueries({ queryKey: ['pedidos-recentes'] });
      queryClient.invalidateQueries({ queryKey: ['pedido', id] });
      queryClient.invalidateQueries({ queryKey: ['pedido', Number(id)] });
      
      showSuccess('Pedido atualizado!', 'As alterações foram salvas com sucesso.');
      navigate('/pedidos');
    },
    onError: (error: any) => {
      closeLoading();
      console.error('Erro ao atualizar pedido:', error);
      const errorMessage = error?.response?.data?.message || 'Erro ao atualizar pedido. Tente novamente.';
      showError('Erro ao atualizar pedido', errorMessage);
    },
  });

  const handleInputChange = (field: keyof FormData, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
    
    // Limpar erro do campo
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.clienteId || formData.clienteId === 0) {
      newErrors.clienteId = 'Cliente é obrigatório';
    }

    if (!formData.tipoPaoId || formData.tipoPaoId === 0) {
      newErrors.tipoPaoId = 'Tipo de pão é obrigatório';
    }

    if (!formData.status) {
      newErrors.status = 'Status é obrigatório';
    }

    if (formData.quantidade <= 0) {
      newErrors.quantidade = 'Quantidade deve ser maior que zero';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateForm()) {
      updatePedidoMutation.mutate(formData);
    }
  };

  const isLoading = pedidoLoading || clientesLoading || tiposPaoLoading;

  if (pedidoError) {
    return (
      <div className="text-center py-12">
        <ExclamationTriangleIcon className="mx-auto h-12 w-12 text-red-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">Erro ao carregar pedido</h3>
        <p className="mt-1 text-sm text-gray-500">
          Ocorreu um erro ao carregar o pedido. Tente novamente.
        </p>
        <div className="mt-6">
          <button
            onClick={() => navigate('/pedidos')}
            className="inline-flex items-center rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500"
          >
            Voltar para Pedidos
          </button>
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
              <h1 className="text-2xl font-bold text-gray-900">Editar Pedido</h1>
              <p className="mt-1 text-sm text-gray-500">
                Edite as informações do pedido
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Formulário */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          {isLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-2 text-sm text-gray-500">Carregando dados...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Cliente */}
              <div>
                <label htmlFor="cliente" className="block text-sm font-medium text-gray-700">
                  Cliente *
                </label>
                <select
                  id="cliente"
                  value={formData.clienteId || ''}
                  onChange={(e) => handleInputChange('clienteId', Number(e.target.value))}
                  className={`mt-1 block w-full rounded-md shadow-sm sm:text-sm ${
                    errors.clienteId 
                      ? 'border-red-300 focus:border-red-500 focus:ring-red-500' 
                      : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'
                  }`}
                >
                  <option value="">Selecione um cliente</option>
                  {clientes?.map((cliente) => (
                    <option key={cliente.id} value={cliente.id}>
                      {cliente.nome} - {cliente.email}
                    </option>
                  ))}
                </select>
                {errors.clienteId && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <ExclamationTriangleIcon className="h-4 w-4 mr-1" />
                    {errors.clienteId}
                  </p>
                )}
              </div>

              {/* Tipo de Pão */}
              <div>
                <label htmlFor="tipoPao" className="block text-sm font-medium text-gray-700">
                  Tipo de Pão *
                </label>
                <select
                  id="tipoPao"
                  value={formData.tipoPaoId || ''}
                  onChange={(e) => handleInputChange('tipoPaoId', Number(e.target.value))}
                  className={`mt-1 block w-full rounded-md shadow-sm sm:text-sm ${
                    errors.tipoPaoId 
                      ? 'border-red-300 focus:border-red-500 focus:ring-red-500' 
                      : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'
                  }`}
                >
                  <option value="">Selecione um tipo de pão</option>
                  {tiposPao?.map((tipo) => (
                    <option key={tipo.id} value={tipo.id}>
                      {tipo.nome} - R$ {Number((tipo as any).precoBase || (tipo as any).preco || 0).toFixed(2)}
                    </option>
                  ))}
                </select>
                {errors.tipoPaoId && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <ExclamationTriangleIcon className="h-4 w-4 mr-1" />
                    {errors.tipoPaoId}
                  </p>
                )}
              </div>

              {/* Status */}
              <div>
                <label htmlFor="status" className="block text-sm font-medium text-gray-700">
                  Status *
                </label>
                <select
                  id="status"
                  value={formData.status || ''}
                  onChange={(e) => handleInputChange('status', e.target.value as StatusPedidoEnum)}
                  className={`mt-1 block w-full rounded-md shadow-sm sm:text-sm ${
                    errors.status 
                      ? 'border-red-300 focus:border-red-500 focus:ring-red-500' 
                      : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'
                  }`}
                >
                  <option value="">Selecione um status</option>
                  {status?.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
                {errors.status && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <ExclamationTriangleIcon className="h-4 w-4 mr-1" />
                    {errors.status}
                  </p>
                )}
              </div>

              {/* Quantidade */}
              <div>
                <label htmlFor="quantidade" className="block text-sm font-medium text-gray-700">
                  Quantidade *
                </label>
                <input
                  type="number"
                  id="quantidade"
                  min="1"
                  value={formData.quantidade || 1}
                  onChange={(e) => handleInputChange('quantidade', Number(e.target.value))}
                  className={`mt-1 block w-full rounded-md shadow-sm sm:text-sm ${
                    errors.quantidade 
                      ? 'border-red-300 focus:border-red-500 focus:ring-red-500' 
                      : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'
                  }`}
                />
                {errors.quantidade && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <ExclamationTriangleIcon className="h-4 w-4 mr-1" />
                    {errors.quantidade}
                  </p>
                )}
              </div>

              {/* Observações */}
              <div>
                <label htmlFor="observacoes" className="block text-sm font-medium text-gray-700">
                  Observações
                </label>
                <textarea
                  id="observacoes"
                  rows={3}
                  value={formData.observacoes}
                  onChange={(e) => handleInputChange('observacoes', e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                  placeholder="Observações adicionais sobre o pedido..."
                />
              </div>

              {/* Botões */}
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => navigate('/pedidos')}
                  className="inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={updatePedidoMutation.isPending}
                  className="inline-flex items-center rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-50"
                >
                  {updatePedidoMutation.isPending ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Salvando...
                    </>
                  ) : (
                    <>
                      <CheckIcon className="-ml-0.5 mr-1.5 h-5 w-5" />
                      Salvar Alterações
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
} 