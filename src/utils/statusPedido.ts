import { StatusPedidoEnum, StatusPedido } from '../types';

// Configuração dos status de pedidos
export const STATUS_PEDIDO_CONFIG: StatusPedido[] = [
  {
    value: StatusPedidoEnum.REALIZADO,
    label: 'Realizado',
    color: '#6B7280', // Cinza
  },
  {
    value: StatusPedidoEnum.ACEITO,
    label: 'Aceito',
    color: '#3B82F6', // Azul
  },
  {
    value: StatusPedidoEnum.EM_PREPARO,
    label: 'Em Preparo',
    color: '#F59E0B', // Amarelo
  },
  {
    value: StatusPedidoEnum.SAIU_PARA_ENTREGA,
    label: 'Saiu para Entrega',
    color: '#8B5CF6', // Roxo
  },
  {
    value: StatusPedidoEnum.FINALIZADO,
    label: 'Finalizado',
    color: '#10B981', // Verde
  },
  {
    value: StatusPedidoEnum.CANCELADO,
    label: 'Cancelado',
    color: '#EF4444', // Vermelho
  },
];

// Função para obter configuração de um status
export const getStatusConfig = (status: StatusPedidoEnum): StatusPedido => {
  const config = STATUS_PEDIDO_CONFIG.find(s => s.value === status);
  return config || STATUS_PEDIDO_CONFIG[0]; // Retorna REALIZADO como padrão
};

// Função para obter todos os status
export const getAllStatus = (): StatusPedido[] => {
  return STATUS_PEDIDO_CONFIG;
};

// Função para obter status ativos (todos exceto cancelado)
export const getActiveStatus = (): StatusPedido[] => {
  return STATUS_PEDIDO_CONFIG.filter(s => s.value !== StatusPedidoEnum.CANCELADO);
};

// Função para verificar se um status é final
export const isFinalStatus = (status: StatusPedidoEnum): boolean => {
  return status === StatusPedidoEnum.FINALIZADO || status === StatusPedidoEnum.CANCELADO;
};

// Função para obter próximo status possível
export const getNextStatus = (currentStatus: StatusPedidoEnum): StatusPedidoEnum | null => {
  const statusOrder = [
    StatusPedidoEnum.REALIZADO,
    StatusPedidoEnum.ACEITO,
    StatusPedidoEnum.EM_PREPARO,
    StatusPedidoEnum.SAIU_PARA_ENTREGA,
    StatusPedidoEnum.FINALIZADO,
  ];

  const currentIndex = statusOrder.indexOf(currentStatus);
  if (currentIndex === -1 || currentIndex === statusOrder.length - 1) {
    return null;
  }

  return statusOrder[currentIndex + 1];
}; 