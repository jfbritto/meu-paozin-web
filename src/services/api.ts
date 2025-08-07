import axios from 'axios';
import {
  Cliente,
  TipoPao,
  Pedido,
  CreateClienteDto,
  UpdateClienteDto,
  CreateTipoPaoDto,
  UpdateTipoPaoDto,
  CreatePedidoDto,
  UpdatePedidoDto,
  DashboardStats,
  PedidoFilters,
  ClienteFilters,
  TipoPaoFilters,
  PaginatedResponse,
  StatusPedidoEnum
} from '../types';

// Configuração base do axios
const api = axios.create({
  baseURL: 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para tratamento de erros
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);

// Serviço de Pedidos
export const pedidosService = {
  // Listar todos os pedidos
  getAll: (filters?: PedidoFilters) => 
    api.get<PaginatedResponse<Pedido>>('/pedidos', { params: filters }),
  
  // Pedidos recentes
  getRecentes: () => 
    api.get<Pedido[]>('/pedidos/recentes'),
  
  // Buscar pedido por ID
  getById: (id: number) => 
    api.get<Pedido>(`/pedidos/${id}`),
  
  // Pedidos por status
  getByStatus: (status: StatusPedidoEnum) => 
    api.get<Pedido[]>(`/pedidos/status/${status}`),
  
  // Pedidos por cliente
  getByCliente: (clienteId: number) => 
    api.get<Pedido[]>(`/pedidos/cliente/${clienteId}`),
  
  // Pedidos por tipo de pão
  getByTipoPao: (tipoPaoId: number) => 
    api.get<Pedido[]>(`/pedidos/tipo-pao/${tipoPaoId}`),
  
  // Criar novo pedido
  create: (data: CreatePedidoDto) => 
    api.post<Pedido>('/pedidos', data),
  
  // Atualizar pedido
  update: (id: number, data: UpdatePedidoDto) => 
    api.patch<Pedido>(`/pedidos/${id}`, data),
  
  // Deletar pedido
  delete: (id: number) => 
    api.delete(`/pedidos/${id}`),
};

// Serviço de Clientes
export const clientesService = {
  // Listar todos os clientes
  getAll: (filters?: ClienteFilters) => 
    api.get<PaginatedResponse<Cliente>>('/clientes', { params: filters }),
  
  // Clientes ativos
  getAtivos: () => 
    api.get<Cliente[]>('/clientes/ativos'),
  
  // Buscar cliente por ID
  getById: (id: number) => 
    api.get<Cliente>(`/clientes/${id}`),
  
  // Buscar por email
  getByEmail: (email: string) => 
    api.get<Cliente>(`/clientes/email/${email}`),
  
  // Criar novo cliente
  create: (data: CreateClienteDto) => 
    api.post<Cliente>('/clientes', data),
  
  // Atualizar cliente
  update: (id: number, data: UpdateClienteDto) => 
    api.patch<Cliente>(`/clientes/${id}`, data),
  
  // Deletar cliente
  delete: (id: number) => 
    api.delete(`/clientes/${id}`),
};

// Serviço de Tipos de Pão
export const tiposPaoService = {
  // Listar todos os tipos
  getAll: (filters?: TipoPaoFilters) => 
    api.get<PaginatedResponse<TipoPao>>('/tipos-pao', { params: filters }),
  
  // Tipos ativos
  getAtivos: () => 
    api.get<TipoPao[]>('/tipos-pao/ativos'),
  
  // Buscar tipo por ID
  getById: (id: number) => 
    api.get<TipoPao>(`/tipos-pao/${id}`),
  
  // Buscar por nome
  getByNome: (nome: string) => 
    api.get<TipoPao>(`/tipos-pao/nome/${nome}`),
  
  // Criar novo tipo
  create: (data: CreateTipoPaoDto) => 
    api.post<TipoPao>('/tipos-pao', data),
  
  // Atualizar tipo
  update: (id: number, data: UpdateTipoPaoDto) => 
    api.patch<TipoPao>(`/tipos-pao/${id}`, data),
  
  // Toggle ativo/inativo
  toggle: (id: number) => 
    api.patch<TipoPao>(`/tipos-pao/${id}/toggle`),
  
  // Deletar tipo
  delete: (id: number) => 
    api.delete(`/tipos-pao/${id}`),
};

// Serviço de Dashboard
export const dashboardService = {
  // Estatísticas do dashboard
  getStats: () => 
    api.get<DashboardStats>('/dashboard/stats'),
};

export default api; 