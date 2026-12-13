# BLOOM MB — Sistema de Gestão Comercial

Aplicação integrada para a loja física e online BLOOM MB.

## Stack
- Next.js 15 + TypeScript
- Supabase PostgreSQL, Auth e Storage
- Vercel com deploy conectado ao GitHub

## Executar localmente

```bash
npm install
cp .env.example .env.local
npm run dev
```

Preencha as variáveis do Supabase no arquivo local. Nunca publique tokens privados ou `service_role` no frontend.

## Variáveis de ambiente

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

## Acesso e segurança

- Login por Supabase Auth; cadastro público não é implementado.
- Rotas protegidas por sessão e vínculo em `public.bloom_proprietarias`.
- RLS ativo nas tabelas do schema public (verificação realizada durante a fundação).
- Operações críticas devem usar as funções transacionais `bloom_*` já existentes no banco.
- Não utilizar `user_metadata` para autorização.

## Banco existente

O projeto Supabase conectado já possuía estrutura BLOOM MB e 21 migrations registradas antes desta etapa. O código preserva essas tabelas e funções. Não recriar ou apagar o schema.

## Módulos

- Dashboard: indicadores reais via `bloom_dashboard`.
- Estoque: consulta de produtos, variações e alertas de nível mínimo.
- Financeiro: resumo gerencial, despesas, contas a pagar e caixas.
- Crediários: clientes e parcelas via `bloom_parcelas`.

## Premissas financeiras

Faturamento, recebimentos, CMV, lucro bruto, lucro líquido gerencial e fluxo de caixa são conceitos distintos. O lucro líquido exibido é gerencial e não substitui escrituração contábil.

## Estado de implementação

A fundação e as telas de consulta dos quatro módulos estão em desenvolvimento. Formulários de cadastro/edição e fluxos transacionais da operação devem ser concluídos e testados antes do uso comercial. Não usar dados fictícios em produção.

## Segurança pendente

O advisor do Supabase sinalizou que a proteção contra senhas vazadas está desativada. Ative-a em Auth > Settings > Password Security e valide a política de senha.

## Deploy

O projeto Vercel `bloom-mb-app` está ligado ao repositório `carlosalbertoc2108-wq/bloom`, branch `main`. Os deploys são disparados por commits. Confirme o estado final do build no painel Vercel.
