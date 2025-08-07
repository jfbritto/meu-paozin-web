# Guia de Uso do SweetAlert2 - Meu Pãozin

## Visão Geral

O sistema agora utiliza o **SweetAlert2** para todos os alertas, tornando a experiência do usuário mais moderna e profissional. Todos os alertas padrão do navegador foram substituídos por alertas personalizados e bonitos.

## Funcionalidades Implementadas

### 🎨 **Alertas Personalizados**

#### **Alertas de Sucesso**
```typescript
import { showSuccess } from '../utils/sweetAlert';

showSuccess('Título', 'Mensagem opcional');
```

#### **Alertas de Erro**
```typescript
import { showError } from '../utils/sweetAlert';

showError('Título', 'Mensagem de erro');
```

#### **Alertas de Aviso**
```typescript
import { showWarning } from '../utils/sweetAlert';

showWarning('Título', 'Mensagem de aviso');
```

#### **Alertas de Informação**
```typescript
import { showInfo } from '../utils/sweetAlert';

showInfo('Título', 'Mensagem informativa');
```

### 🔄 **Confirmações**

#### **Confirmação Simples**
```typescript
import { showConfirm } from '../utils/sweetAlert';

const result = await showConfirm('Título', 'Mensagem');
if (result.isConfirmed) {
  // Usuário confirmou
}
```

#### **Confirmação de Exclusão**
```typescript
import { showDeleteConfirm } from '../utils/sweetAlert';

const result = await showDeleteConfirm('nome do item');
if (result.isConfirmed) {
  // Excluir item
}
```

### ⏳ **Loading States**

#### **Mostrar Loading**
```typescript
import { showLoading } from '../utils/sweetAlert';

showLoading('Carregando dados...');
```

#### **Fechar Loading**
```typescript
import { closeLoading } from '../utils/sweetAlert';

closeLoading();
```

### 🍞 **Toasts (Notificações)**

#### **Toast de Sucesso**
```typescript
import { showSuccessToast } from '../utils/sweetAlert';

showSuccessToast('Operação realizada com sucesso!');
```

#### **Toast de Erro**
```typescript
import { showErrorToast } from '../utils/sweetAlert';

showErrorToast('Erro ao realizar operação');
```

### 📝 **Input com Validação**
```typescript
import { showInput } from '../utils/sweetAlert';

const result = await showInput(
  'Título',
  'Label do input',
  'Placeholder',
  'Valor inicial'
);

if (result.isConfirmed) {
  console.log(result.value); // Valor digitado
}
```

## Exemplos de Uso no Sistema

### **Criando um Pedido**
```typescript
const createPedidoMutation = useMutation({
  mutationFn: async (data: CreatePedidoDto) => {
    showLoading('Criando pedido...');
    const response = await pedidosService.create(data);
    closeLoading();
    return response.data;
  },
  onSuccess: () => {
    showSuccess('Pedido criado!', 'O pedido foi adicionado ao sistema.');
    navigate('/pedidos');
  },
  onError: (error: any) => {
    closeLoading();
    showError('Erro ao criar pedido', 'Tente novamente.');
  },
});
```

### **Excluindo um Item**
```typescript
const handleDelete = async (id: number, itemName: string) => {
  const result = await showDeleteConfirm(itemName);
  if (result.isConfirmed) {
    deleteMutation.mutate(id);
  }
};
```

### **Atualizando Status**
```typescript
const updateStatusMutation = useMutation({
  mutationFn: async (data) => {
    showLoading('Atualizando...');
    const response = await api.update(data);
    closeLoading();
    return response.data;
  },
  onSuccess: () => {
    showSuccess('Status atualizado!', 'Alteração realizada com sucesso.');
  },
  onError: (error: any) => {
    closeLoading();
    showError('Erro ao atualizar', 'Tente novamente.');
  },
});
```

## Personalização

### **Cores do Tema**
- **Sucesso**: Verde (#10B981)
- **Erro**: Vermelho (#EF4444)
- **Aviso**: Amarelo (#F59E0B)
- **Info**: Azul (#3B82F6)
- **Confirmação**: Azul (#3B82F6)

### **Estilo Visual**
- **Bordas**: Arredondadas (rounded-lg)
- **Sombras**: Elevadas (shadow-xl)
- **Tipografia**: Consistente com Tailwind CSS
- **Animações**: Suaves e profissionais

## Vantagens do SweetAlert2

### ✅ **Melhor UX**
- Alertas mais bonitos e profissionais
- Animações suaves
- Feedback visual claro

### ✅ **Consistência**
- Todos os alertas seguem o mesmo padrão
- Cores padronizadas
- Comportamento uniforme

### ✅ **Funcionalidade**
- Confirmações mais claras
- Loading states visuais
- Toasts não intrusivos

### ✅ **Acessibilidade**
- Suporte a teclado
- Foco automático
- Mensagens claras

## Componentes Atualizados

### **Páginas de Criação**
- ✅ `NovoPedido.tsx`
- ✅ `NovoCliente.tsx`
- ✅ `NovoTipoPao.tsx`
- ✅ `NovoStatus.tsx`

### **Páginas de Edição**
- ✅ `EditarPedido.tsx`
- ✅ `EditarCliente.tsx`
- ✅ `EditarTipoPao.tsx`
- ✅ `EditarStatus.tsx`

### **Páginas de Listagem**
- ✅ `PedidosList.tsx`
- ✅ `ClientesList.tsx`
- ✅ `TiposPaoList.tsx`
- ✅ `StatusList.tsx`

### **Dashboard**
- ✅ `Dashboard.tsx` (toast de boas-vindas)

## Configuração

O SweetAlert2 está configurado no arquivo `src/utils/sweetAlert.ts` com:

- **Tema personalizado** para o sistema
- **Cores do Tailwind CSS**
- **Classes CSS customizadas**
- **Comportamento padronizado**

## Próximas Melhorias

1. **Toasts de Notificação**: Para atualizações em tempo real
2. **Alertas de Validação**: Para formulários
3. **Confirmações Avançadas**: Com opções customizadas
4. **Temas Dinâmicos**: Baseado no modo claro/escuro

---

*Implementado com ❤️ para melhorar a experiência do usuário* 