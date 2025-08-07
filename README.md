# 🥖 MeuPaoZin - Sistema de Gestão de Padaria

Um sistema completo de gestão para padarias, desenvolvido com React, TypeScript e Tailwind CSS.

## 🚀 Funcionalidades

### 📊 Dashboard
- Visão geral com estatísticas
- Cards com métricas importantes
- Lista de pedidos recentes
- Gráficos básicos

### 📦 Gestão de Pedidos
- Lista completa de pedidos com filtros
- Formulário de novo pedido com validação
- Página de detalhes com informações completas
- Funcionalidades de editar e deletar
- Filtros por status, cliente e tipo de pão

### 👥 Gestão de Clientes
- Lista de clientes com busca e filtros
- Formulário de novo cliente
- Perfil do cliente com histórico de pedidos
- Status ativo/inativo

### 🍞 Gestão de Produtos
- CRUD completo para tipos de pão
- Preços e descrições
- Status ativo/inativo
- Toggle de ativação

### 📊 Gestão de Status
- CRUD completo para status de pedidos
- Cores personalizadas
- Status padrão
- Toggle de ativação

## 🛠️ Tecnologias Utilizadas

- **React 19** - Framework principal
- **TypeScript** - Tipagem estática
- **React Router** - Navegação
- **React Query** - Gerenciamento de estado
- **Axios** - Cliente HTTP
- **Tailwind CSS** - Estilização
- **Heroicons** - Ícones
- **Headless UI** - Componentes acessíveis

## 📋 Pré-requisitos

- Node.js 18+
- npm ou yarn
- Backend NestJS rodando em `http://localhost:3000`

## 🚀 Como Executar

1. **Instalar dependências:**
```bash
npm install
```

2. **Executar o projeto:**
```bash
npm start
```

3. **Acessar a aplicação:**
```
http://localhost:3001
```

## 📁 Estrutura do Projeto

```
src/
├── components/          # Componentes reutilizáveis
│   └── Layout.tsx      # Layout principal com navegação
├── pages/              # Páginas da aplicação
│   ├── Dashboard.tsx   # Dashboard principal
│   ├── PedidosList.tsx # Lista de pedidos
│   ├── NovoPedido.tsx  # Formulário de novo pedido
│   ├── DetalhesPedido.tsx # Detalhes do pedido
│   ├── ClientesList.tsx # Lista de clientes
│   ├── TiposPaoList.tsx # Lista de tipos de pão
│   └── StatusList.tsx  # Lista de status
├── services/           # Serviços de API
│   └── api.ts         # Configuração e endpoints
├── types/             # Tipos TypeScript
│   └── index.ts       # Definições de tipos
└── App.tsx           # Componente principal
```

## 🔧 Configuração da API

O sistema está configurado para conectar com o backend NestJS em:
- **URL Base:** `http://localhost:3000/api`
- **Documentação:** `http://localhost:3000/api/docs`

### Endpoints Principais

- **Pedidos:** `/api/pedidos`
- **Clientes:** `/api/clientes`
- **Tipos de Pão:** `/api/tipos-pao`
- **Status:** `/api/status-pedido`

## 🎨 Design System

O sistema utiliza Tailwind CSS com:
- **Cores:** Paleta azul como cor principal
- **Tipografia:** Sistema de fontes responsivo
- **Componentes:** Design consistente e acessível
- **Responsividade:** Layout adaptável para mobile

## 📱 Funcionalidades Responsivas

- **Desktop:** Layout completo com sidebar
- **Mobile:** Menu hambúrguer e layout adaptado
- **Tablet:** Layout intermediário

## 🔍 Funcionalidades de Busca e Filtros

- **Busca global** em todas as listas
- **Filtros avançados** por status, cliente, tipo
- **Paginação** automática
- **Ordenação** por data e relevância

## 🚀 Próximas Funcionalidades

- [ ] Autenticação e autorização
- [ ] Relatórios avançados
- [ ] Exportação de dados
- [ ] Notificações em tempo real
- [ ] Temas claro/escuro
- [ ] Testes unitários
- [ ] PWA (Progressive Web App)

## 📝 Licença

Este projeto está sob a licença MIT.

---

**Desenvolvido com ❤️ para padarias**
