import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  ArrowLeftIcon,
  CheckIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { pedidosService, clientesService, tiposPaoService } from '../services/api';
import { CreatePedidoDto } from '../types';
import { showSuccess, showError, showLoading, closeLoading } from '../utils/sweetAlert';

export default function NovoPedido() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState<CreatePedidoDto>({
    clienteId: 0,
    tipoPaoId: 0,
    quantidade: 1,
    observacoes: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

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

  // Mutation para criar pedido
  const createPedidoMutation = useMutation({
    mutationFn: async (data: CreatePedidoDto) => {
      showLoading('Criando pedido...');
      const response = await pedidosService.create(data);
      closeLoading();
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pedidos'] });
      queryClient.invalidateQueries({ queryKey: ['pedidos-recentes'] });
      showSuccess('Pedido criado com sucesso!', 'O pedido foi adicionado ao sistema.');
      navigate('/pedidos');
    },
    onError: (error: any) => {
      closeLoading();
      console.error('Erro ao criar pedido:', error);
      const errorMessage = error?.response?.data?.message || 'Erro ao criar pedido. Tente novamente.';
      showError('Erro ao criar pedido', errorMessage);
    },
  });

  const handleInputChange = (field: keyof CreatePedidoDto, value: any) => {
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

    if (formData.quantidade <= 0) {
      newErrors.quantidade = 'Quantidade deve ser maior que zero';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateForm()) {
      createPedidoMutation.mutate(formData);
    } else {
      showError('Formulário inválido', 'Por favor, corrija os erros antes de continuar.');
    }
  };

  const isLoading = clientesLoading || tiposPaoLoading;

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
              <h1 className="text-2xl font-bold text-gray-900">Novo Pedido</h1>
              <p className="mt-1 text-sm text-gray-500">
                Crie um novo pedido para a padaria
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



              {/* Quantidade */}
              <div>
                <label htmlFor="quantidade" className="block text-sm font-medium text-gray-700">
                  Quantidade *
                </label>
                <input
                  type="number"
                  id="quantidade"
                  min="1"
                  value={formData.quantidade}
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
                  disabled={createPedidoMutation.isPending}
                  className="inline-flex items-center rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-50"
                >
                  {createPedidoMutation.isPending ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Criando...
                    </>
                  ) : (
                    <>
                      <CheckIcon className="-ml-0.5 mr-1.5 h-5 w-5" />
                      Criar Pedido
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