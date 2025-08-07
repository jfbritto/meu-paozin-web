import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  ArrowLeftIcon,
  CheckIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { tiposPaoService } from '../services/api';
import { CreateTipoPaoDto } from '../types';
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

export default function NovoTipoPao() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState<CreateTipoPaoDto>({
    nome: '',
    descricao: '',
    precoBase: 0,
  });
  const [precoDisplay, setPrecoDisplay] = useState<string>('R$ 0,00');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const createTipoPaoMutation = useMutation({
    mutationFn: async (data: CreateTipoPaoDto) => {
      showLoading('Criando tipo de pão...');
      const response = await tiposPaoService.create(data);
      closeLoading();
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tipos-pao'] });
      showSuccess('Tipo de pão criado!', 'O novo tipo de pão foi adicionado ao sistema.');
      navigate('/tipos-pao');
    },
    onError: (error: any) => {
      closeLoading();
      console.error('Erro ao criar tipo de pão:', error);
      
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
          showError('Erro ao criar', validationErrors);
        }
      } else {
        const errorMessage = error?.response?.data?.message || 'Erro ao criar tipo de pão. Tente novamente.';
        showError('Erro ao criar tipo de pão', errorMessage);
      }
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validação
    const newErrors: Record<string, string> = {};
    
    if (!formData.nome.trim()) {
      newErrors.nome = 'Nome é obrigatório';
    }
    
    if (formData.precoBase <= 0) {
      newErrors.precoBase = 'Preço deve ser maior que zero';
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    
    createTipoPaoMutation.mutate(formData);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'precoBase' ? parseFloat(value) || 0 : value
    }));
    
    // Limpar erro do campo
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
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
      setErrors(prev => ({ ...prev, precoBase: '' }));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/tipos-pao')}
            className="flex items-center text-gray-600 hover:text-gray-900"
          >
            <ArrowLeftIcon className="h-5 w-5 mr-2" />
            Voltar
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Novo Tipo de Pão</h1>
            <p className="mt-1 text-sm text-gray-500">
              Adicione um novo tipo de pão ao sistema
            </p>
          </div>
        </div>
      </div>

      {/* Formulário */}
      <div className="bg-white shadow rounded-lg">
        <form onSubmit={handleSubmit} className="space-y-6 p-6">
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
              className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm ${
                errors.nome ? 'border-red-500' : ''
              }`}
              placeholder="Ex: Pão de Mandioca"
            />
            {errors.nome && (
              <p className="mt-1 text-sm text-red-600">{errors.nome}</p>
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
              value={formData.descricao}
              onChange={handleInputChange}
              rows={3}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              placeholder="Descrição opcional do tipo de pão"
            />
          </div>

          {/* Preço Base */}
          <div>
            <label htmlFor="precoBase" className="block text-sm font-medium text-gray-700">
              Preço Base (R$) *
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
                className={`block w-full pl-10 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm ${
                  errors.precoBase ? 'border-red-500' : ''
                }`}
                placeholder="R$ 0,00"
              />
            </div>
            {errors.precoBase && (
              <p className="mt-1 text-sm text-red-600">{errors.precoBase}</p>
            )}
          </div>

          {/* Botões */}
          <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={() => navigate('/tipos-pao')}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={createTipoPaoMutation.isPending}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
            >
              {createTipoPaoMutation.isPending ? (
                <>
                  <ExclamationTriangleIcon className="h-4 w-4 mr-2" />
                  Salvando...
                </>
              ) : (
                <>
                  <CheckIcon className="h-4 w-4 mr-2" />
                  Salvar Tipo de Pão
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
} 