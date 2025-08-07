// Tipos base para todas as entidades
export interface BaseEntity {
  id: number;
  createdAt: string;
  updatedAt: string;
}

// Enum de Status de Pedidos (fixo)
export enum StatusPedidoEnum {
  REALIZADO = 'REALIZADO',
  ACEITO = 'ACEITO',
  EM_PREPARO = 'EM_PREPARO',
  SAIU_PARA_ENTREGA = 'SAIU_PARA_ENTREGA',
  FINALIZADO = 'FINALIZADO',
  CANCELADO = 'CANCELADO',
}

// Interface para Status de Pedido (para exibição)
export interface StatusPedido {
  value: StatusPedidoEnum;
  label: string;
  color: string;
}

// Cliente
export interface Cliente extends BaseEntity {
  nome: string;
  email: string;
  telefone?: string;
  endereco?: string;
  ativo: boolean;
}

// Tipo de Pão
export interface TipoPao extends BaseEntity {
  nome: string;
  descricao?: string;
  precoBase: number;
  ativo: boolean;
}

// Pedido
export interface Pedido extends BaseEntity {
  cliente: Cliente;
  tipoPao: TipoPao;
  status: StatusPedidoEnum;
  quantidade: number;
  observacoes?: string;
  valorTotal: number;
}

// DTOs para criação e atualização
export interface CreateClienteDto {
  nome: string;
  email: string;
  telefone?: string;
  endereco?: string;
}

export interface UpdateClienteDto extends Partial<CreateClienteDto> {
  ativo?: boolean;
}

export interface CreateTipoPaoDto {
  nome: string;
  descricao?: string;
  precoBase: number;
}

export interface UpdateTipoPaoDto extends Partial<CreateTipoPaoDto> {
  ativo?: boolean;
}

export interface CreatePedidoDto {
  clienteId: number;
  tipoPaoId: number;
  status?: StatusPedidoEnum; // Opcional - backend define status padrão
  quantidade: number;
  observacoes?: string;
}

export interface UpdatePedidoDto extends Partial<CreatePedidoDto> {}

// Tipos para respostas da API
export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Tipos para estatísticas
export interface DashboardStats {
  totalPedidos: number;
  totalClientes: number;
  totalTiposPao: number;
  pedidosHoje: number;
  pedidosSemana: number;
  pedidosMes: number;
}

// Tipos para filtros
export interface PedidoFilters {
  status?: StatusPedidoEnum;
  clienteId?: number;
  tipoPaoId?: number;
  dataInicio?: string;
  dataFim?: string;
  search?: string;
}

export interface ClienteFilters {
  ativo?: boolean;
  search?: string;
}

export interface TipoPaoFilters {
  ativo?: boolean;
  search?: string;
}

export interface StatusFilters {
  ativo?: boolean;
  search?: string;
} 