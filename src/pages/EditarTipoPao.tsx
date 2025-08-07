import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  ArrowLeftIcon,
  CheckIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { tiposPaoService } from '../services/api';
import { UpdateTipoPaoDto } from '../types';
import { showSuccess, showError, showLoading, closeLoading } from '../utils/sweetAlert';

// Função para formatar valor como moeda brasileira
const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
};

// Função para converter string formatada em número
const parseCurrency = (value: string): number => {
  // Remove todos os caracteres não numéricos exceto vírgula e ponto
  const cleanValue = value.replace(/[^\d,.-]/g, '');
  
  // Substitui vírgula por ponto para conversão
  const normalizedValue = cleanValue.replace(',', '.');
  
  // Converte para número
  const number = parseFloat(normalizedValue);
  
  return isNaN(number) ? 0 : number;
};

// Função para formatar input de moeda
const formatCurrencyInput = (value: string): string => {
  // Remove tudo exceto números
  const numbers = value.replace(/\D/g, '');
  
  // Converte para centavos
  const cents = parseInt(numbers) || 0;
  const reais = cents / 100;
  
  // Formata como moeda
  return formatCurrency(reais);
};

type FormData = {
  nome: string;
  descricao: string;
  precoBase: number;
  ativo: boolean;
};

export default function EditarTipoPao() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState<FormData>({
    nome: '',
    descricao: '',
    precoBase: 0,
    ativo: true,
  });
  const [precoDisplay, setPrecoDisplay] = useState<string>('R$ 0,00');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Query para buscar tipo de pão existente
  const { data: tipoPao, isLoading, error } = useQuery({
    queryKey: ['tipo-pao', id],
    queryFn: async () => {
      const response = await tiposPaoService.getById(Number(id));
      return response.data;
    },
    enabled: !!id,
  });

  // Preencher formulário quando tipo de pão for carregado
  useEffect(() => {
    if (tipoPao) {
      const preco = (tipoPao as any).precoBase || (tipoPao as any).preco || 0;
      setFormData({
        nome: tipoPao.nome || '',
        descricao: tipoPao.descricao || '',
        precoBase: preco,
        ativo: tipoPao.ativo !== false,
      });
      setPrecoDisplay(formatCurrency(preco));
    }
  }, [tipoPao]);

  // Mutation para atualizar tipo de pão
  const updateTipoPaoMutation = useMutation({
    mutationFn: async (data: UpdateTipoPaoDto) => {
      showLoading('Atualizando tipo de pão...');
      const response = await tiposPaoService.update(Number(id), data);
      closeLoading();
      return response.data;
    },
    onSuccess: () => {
      // Invalidar queries relacionadas ao tipo de pão
      queryClient.invalidateQueries({ queryKey: ['tipos-pao'] });
      queryClient.invalidateQueries({ queryKey: ['tipo-pao', id] });
      queryClient.invalidateQueries({ queryKey: ['tipo-pao', Number(id)] });
      
      showSuccess('Tipo de pão atualizado!', 'As informações foram salvas com sucesso.');
      navigate('/tipos-pao');
    },
    onError: (error: any) => {
      closeLoading();
      console.error('Erro ao atualizar tipo de pão:', error);
      
      // Tratar erros de validação da API
      if (error?.response?.data?.error?.message) {
        const validationErrors = error.response.data.error.message;
        if (Array.isArray(validationErrors)) {
          // Mapear erros de validação para campos específicos
          const newErrors: Record<string, string> = {};
          validationErrors.forEach((errorMsg: string) => {
            if (errorMsg.includes('Preço base')) {
              newErrors.precoBase = errorMsg;
            } else if (errorMsg.includes('Nome')) {
              newErrors.nome = errorMsg;
            } else if (errorMsg.includes('Descrição')) {
              newErrors.descricao = errorMsg;
            }
          });
          setErrors(newErrors);
          showError('Erro de validação', 'Por favor, corrija os campos destacados.');
        } else {
          showError('Erro ao atualizar', validationErrors);
        }
      } else {
        const errorMessage = error?.response?.data?.message || 'Erro ao atualizar tipo de pão. Tente novamente.';
        showError('Erro ao atualizar', errorMessage);
      }
    },
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseFloat(value) || 0 : value,
    }));
    
    // Limpar erro do campo
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handlePrecoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    
    // Formata o valor digitado
    const formattedValue = formatCurrencyInput(value);
    setPrecoDisplay(formattedValue);
    
    // Converte para número para o formData
    const numericValue = parseCurrency(formattedValue);
    setFormData(prev => ({
      ...prev,
      precoBase: numericValue,
    }));
    
    // Limpar erro do campo
    if (errors.precoBase) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors.precoBase;
        return newErrors;
      });
    }
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: checked,
    }));
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.nome.trim()) {
      newErrors.nome = 'Nome é obrigatório';
    }

    if (formData.precoBase <= 0) {
      newErrors.precoBase = 'Preço deve ser maior que zero';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateForm()) {
      updateTipoPaoMutation.mutate(formData);
    }
  };

  if (error) {
    return (
      <div className="text-center py-12">
        <ExclamationTriangleIcon className="mx-auto h-12 w-12 text-red-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">Erro ao carregar tipo de pão</h3>
        <p className="mt-1 text-sm text-gray-500">
          Ocorreu um erro ao carregar o tipo de pão. Tente novamente.
        </p>
        <div className="mt-6">
          <button
            onClick={() => navigate('/tipos-pao')}
            className="inline-flex items-center rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500"
          >
            Voltar para Tipos de Pão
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
              onClick={() => navigate('/tipos-pao')}
              className="mr-4 p-2 text-gray-400 hover:text-gray-600"
            >
              <ArrowLeftIcon className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Editar Tipo de Pão</h1>
              <p className="mt-1 text-sm text-gray-500">
                Edite as informações do tipo de pão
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
              {/* Nome */}
              <div>
                <label htmlFor="nome" className="block text-sm font-medium text-gray-700">
                  Nome *
                </label>
                <input
                  type="text"
                  id="nome"
                  name="nome"
                  value={formData.nome}
                  onChange={handleInputChange}
                  className={`mt-1 block w-full rounded-md shadow-sm sm:text-sm ${
                    errors.nome 
                      ? 'border-red-300 focus:border-red-500 focus:ring-red-500' 
                      : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'
                  }`}
                  placeholder="Nome do tipo de pão"
                />
                {errors.nome && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <ExclamationTriangleIcon className="h-4 w-4 mr-1" />
                    {errors.nome}
                  </p>
                )}
              </div>

              {/* Descrição */}
              <div>
                <label htmlFor="descricao" className="block text-sm font-medium text-gray-700">
                  Descrição
                </label>
                <textarea
                  id="descricao"
                  name="descricao"
                  rows={3}
                  value={formData.descricao}
                  onChange={handleInputChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                  placeholder="Descrição detalhada do tipo de pão..."
                />
              </div>

              {/* Preço Base */}
              <div>
                <label htmlFor="precoBase" className="block text-sm font-medium text-gray-700">
                  Preço Base *
                </label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-gray-500 sm:text-sm">R$</span>
                  </div>
                  <input
                    type="text"
                    id="precoBase"
                    name="precoBase"
                    value={precoDisplay}
                    onChange={handlePrecoChange}
                    className={`block w-full pl-10 rounded-md shadow-sm sm:text-sm ${
                      errors.precoBase 
                        ? 'border-red-300 focus:border-red-500 focus:ring-red-500' 
                        : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'
                    }`}
                    placeholder="R$ 0,00"
                  />
                </div>
                {errors.precoBase && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <ExclamationTriangleIcon className="h-4 w-4 mr-1" />
                    {errors.precoBase}
                  </p>
                )}
              </div>

              {/* Ativo */}
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="ativo"
                  name="ativo"
                  checked={formData.ativo}
                  onChange={handleCheckboxChange}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="ativo" className="ml-2 block text-sm text-gray-900">
                  Ativo
                </label>
              </div>

              {/* Botões */}
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => navigate('/tipos-pao')}
                  className="inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={updateTipoPaoMutation.isPending}
                  className="inline-flex items-center rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-50"
                >
                  {updateTipoPaoMutation.isPending ? (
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