# 🎯 Guia de Desenvolvimento do Frontend - MeuPaoZin

## 📋 Visão Geral

Este documento mapeia todos os endpoints da API NestJS e sugere as telas necessárias para o sistema web.

## 🌐 Endpoints da API

### 📦 **PEDIDOS** (`/api/pedidos`)
| Método | Endpoint | Descrição | Tela Sugerida |
|--------|----------|-----------|---------------|
| `GET` | `/api/pedidos` | Listar todos os pedidos | 📄 Lista de Pedidos |
| `GET` | `/api/pedidos/recentes` | Pedidos recentes | 🏠 Dashboard |
| `GET` | `/api/pedidos/:id` | Buscar pedido por ID | 📋 Detalhes do Pedido |
| `GET` | `/api/pedidos/status/:statusId` | Pedidos por status | 🔍 Filtros |
| `GET` | `/api/pedidos/cliente/:clienteId` | Pedidos por cliente | 👤 Perfil do Cliente |
| `GET` | `/api/pedidos/tipo-pao/:tipoPaoId` | Pedidos por tipo de pão | 🍞 Relatórios |
| `POST` | `/api/pedidos` | Criar novo pedido | ➕ Novo Pedido |
| `PATCH` | `/api/pedidos/:id` | Atualizar pedido | ✏️ Editar Pedido |
| `DELETE` | `/api/pedidos/:id` | Deletar pedido | 🗑️ Confirmação |

### 👥 **CLIENTES** (`/api/clientes`)
| Método | Endpoint | Descrição | Tela Sugerida |
|--------|----------|-----------|---------------|
| `GET` | `/api/clientes` | Listar todos os clientes | 📄 Lista de Clientes |
| `GET` | `/api/clientes/ativos` | Clientes ativos | 🔍 Filtros |
| `GET` | `/api/clientes/:id` | Buscar cliente por ID | 👤 Perfil do Cliente |
| `GET` | `/api/clientes/email/:email` | Buscar por email | 🔍 Busca |
| `POST` | `/api/clientes` | Criar novo cliente | ➕ Novo Cliente |
| `PATCH` | `/api/clientes/:id` | Atualizar cliente | ✏️ Editar Cliente |
| `DELETE` | `/api/clientes/:id` | Deletar cliente | 🗑️ Confirmação |

### 🍞 **TIPOS DE PÃO** (`/api/tipos-pao`)
| Método | Endpoint | Descrição | Tela Sugerida |
|--------|----------|-----------|---------------|
| `GET` | `/api/tipos-pao` | Listar todos os tipos | 📄 Lista de Tipos |
| `GET` | `/api/tipos-pao/ativos` | Tipos ativos | 🔍 Filtros |
| `GET` | `/api/tipos-pao/:id` | Buscar tipo por ID | 📋 Detalhes do Tipo |
| `GET` | `/api/tipos-pao/nome/:nome` | Buscar por nome | 🔍 Busca |
| `POST` | `/api/tipos-pao` | Criar novo tipo | ➕ Novo Tipo |
| `PATCH` | `/api/tipos-pao/:id` | Atualizar tipo | ✏️ Editar Tipo |
| `PATCH` | `/api/tipos-pao/:id/toggle` | Ativar/Desativar | 🔄 Toggle |
| `DELETE` | `/api/tipos-pao/:id` | Deletar tipo | 🗑️ Confirmação |

### 📊 **STATUS DE PEDIDOS** (`/api/status-pedido`)
| Método | Endpoint | Descrição | Tela Sugerida |
|--------|----------|-----------|---------------|
| `GET` | `/api/status-pedido` | Listar todos os status | 📄 Lista de Status |
| `GET` | `/api/status-pedido/ativos` | Status ativos | 🔍 Filtros |
| `GET` | `/api/status-pedido/padrao` | Status padrão | ⚙️ Configurações |
| `GET` | `/api/status-pedido/:id` | Buscar status por ID | 📋 Detalhes do Status |
| `GET` | `/api/status-pedido/nome/:nome` | Buscar por nome | 🔍 Busca |
| `POST` | `/api/status-pedido` | Criar novo status | ➕ Novo Status |
| `PATCH` | `/api/status-pedido/:id` | Atualizar status | ✏️ Editar Status |
| `PATCH` | `/api/status-pedido/:id/toggle` | Ativar/Desativar | 🔄 Toggle |
| `DELETE` | `/api/status-pedido/:id` | Deletar status | 🗑️ Confirmação |

## 🎨 Estrutura de Telas Sugerida

### 🏠 **Páginas Principais**
1. **Dashboard** (`/`) - Visão geral com estatísticas
2. **Pedidos** (`/pedidos`) - Lista e gerenciamento de pedidos
3. **Clientes** (`/clientes`) - Lista e gerenciamento de clientes
4. **Tipos de Pão** (`/tipos-pao`) - Catálogo de produtos
5. **Status** (`/status`) - Configuração de status

### 📄 **Páginas de Listagem**
- `PedidosList.tsx` - Lista de pedidos com filtros
- `ClientesList.tsx` - Lista de clientes
- `TiposPaoList.tsx` - Lista de tipos de pão
- `StatusList.tsx` - Lista de status

### ➕ **Páginas de Criação**
- `NovoPedido.tsx` - Formulário de novo pedido
- `NovoCliente.tsx` - Formulário de novo cliente
- `NovoTipoPao.tsx` - Formulário de novo tipo
- `NovoStatus.tsx` - Formulário de novo status

### ✏️ **Páginas de Edição**
- `EditarPedido.tsx` - Editar pedido existente
- `EditarCliente.tsx` - Editar cliente existente
- `EditarTipoPao.tsx` - Editar tipo de pão
- `EditarStatus.tsx` - Editar status

### 📋 **Páginas de Detalhes**
- `DetalhesPedido.tsx` - Visualizar pedido completo
- `PerfilCliente.tsx` - Perfil do cliente com histórico
- `DetalhesTipoPao.tsx` - Detalhes do tipo de pão

### 🔍 **Páginas de Busca/Filtros**
- `BuscaPedidos.tsx` - Busca avançada de pedidos
- `Relatorios.tsx` - Relatórios e análises

## 🛠️ Como Solicitar Desenvolvimento

### **Comandos para Solicitar Telas:**

```bash
# 1. Criar estrutura base
"crie a estrutura de pastas e arquivos base do projeto"

# 2. Criar tipos TypeScript
"crie os tipos TypeScript baseados na API"

# 3. Criar serviço de API
"crie o serviço de API para conectar com o backend"

# 4. Criar componentes base
"crie os componentes base (Layout, Header, Sidebar)"

# 5. Criar páginas específicas
"crie a página de Dashboard"
"crie a página de Lista de Pedidos"
"crie a página de Novo Pedido"
"crie a página de Lista de Clientes"
"crie a página de Tipos de Pão"
"crie a página de Status"

# 6. Criar formulários
"crie o formulário de novo pedido"
"crie o formulário de novo cliente"
"crie o formulário de novo tipo de pão"

# 7. Criar componentes reutilizáveis
"crie um componente de tabela reutilizável"
"crie um componente de modal de confirmação"
"crie um componente de filtros"
```

### **Exemplo de Solicitação Completa:**

```
"Baseado na API, crie:

1. Tipos TypeScript para todas as entidades
2. Serviço de API com todos os endpoints
3. Layout principal com navegação
4. Dashboard com estatísticas
5. Página de lista de pedidos com:
   - Tabela com dados
   - Filtros por status/cliente/tipo
   - Botões de ação (editar/deletar)
   - Paginação
6. Formulário de novo pedido com:
   - Seleção de cliente
   - Seleção de tipo de pão
   - Seleção de status
   - Campo de quantidade
   - Campo de observações
7. Página de detalhes do pedido
8. Páginas de CRUD para clientes
9. Páginas de CRUD para tipos de pão
10. Páginas de CRUD para status

Use Tailwind CSS para estilização e React Query para gerenciamento de estado."
```

## 🎯 Prioridades de Desenvolvimento

### **Fase 1 - Estrutura Base**
1. ✅ Tipos TypeScript
2. ✅ Serviço de API
3. ✅ Layout principal
4. ✅ Dashboard

### **Fase 2 - Funcionalidades Principais**
1. 📄 Lista de Pedidos
2. ➕ Novo Pedido
3. 📋 Detalhes do Pedido
4. 👥 Lista de Clientes

### **Fase 3 - Funcionalidades Secundárias**
1. 🍞 Tipos de Pão
2. 📊 Status de Pedidos
3. 🔍 Filtros avançados
4. 📈 Relatórios

### **Fase 4 - Melhorias**
1. 🎨 Temas e personalização
2. 📱 Responsividade
3. ⚡ Performance
4. 🧪 Testes

## 🔧 Tecnologias Utilizadas

- **React 19** - Framework principal
- **TypeScript** - Tipagem estática
- **React Router** - Navegação
- **React Query** - Gerenciamento de estado
- **Axios** - Cliente HTTP
- **Tailwind CSS** - Estilização
- **Heroicons** - Ícones
- **Headless UI** - Componentes acessíveis

## 📝 Notas Importantes

- **Backend**: Rodando em `http://localhost:3000/api`
- **Frontend**: Rodando em `http://localhost:3001`
- **CORS**: Configurado no backend
- **Swagger**: Disponível em `http://localhost:3000/api/docs`

---

**💡 Dica**: Use este guia como referência para solicitar o desenvolvimento das telas de forma organizada e eficiente! 