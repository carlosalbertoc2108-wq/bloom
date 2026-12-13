# BLOOM MB — Sistema de Gestão Comercial

Aplicação única para gestão da loja física e online BLOOM MB.

## Stack inicial
- Next.js + TypeScript
- Supabase PostgreSQL, Auth e Storage (conexão pendente)
- Deploy na Vercel (conexão pendente)

## Desenvolvimento

```bash
npm install
cp .env.example .env.local
npm run dev
```

Preencha as variáveis do Supabase em `.env.local`. Nunca publique chaves privadas ou `service_role` no frontend.

## Escopo
Menu principal: Dashboard, Estoque, Financeiro e Crediários. As funções de fornecedores/compras e vendas/trocas ficam em Estoque; caixa/despesas/relatórios em Financeiro; clientes/parcelas em Crediários.

## Estado de implantação
A estrutura inicial está sendo preparada. Banco, autenticação, operações comerciais, testes e deploy só serão marcados como concluídos após conexão e validação reais.
