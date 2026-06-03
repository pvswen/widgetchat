# WidgetChat

SaaS em Next.js para configurar um chatbot de IA treinado com FAQ e incorporar em qualquer site por um script standalone.

## Stack

- Next.js 15 com App Router e TypeScript
- Supabase Auth, PostgreSQL e RLS
- Tailwind CSS v4
- Google Gemini API via `@google/genai`
- Widget em JavaScript puro em `public/widget.js`

## Configuração local

1. Instale as dependências:

```bash
npm install
```

2. Copie `.env.example` para `.env.local` e preencha:

```bash
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
GEMINI_API_KEY=your-gemini-api-key
GEMINI_MODEL=gemini-2.5-flash
NEXT_PUBLIC_DEMO_WIDGET_TOKEN=
```

3. Execute `supabase/schema.sql` no SQL Editor do Supabase.

4. Rode o app:

```bash
npm run dev
```

## Deploy na Vercel

No dashboard, o snippet usa primeiro o host real da pagina atual. Em producao na Vercel,
ele deve sair como:

```html
<script async src="https://widgetchat-five.vercel.app/widget.js?token=TOKEN_DO_BOT"></script>
```

Se `NEXT_PUBLIC_SITE_URL` estiver configurado na Vercel, mantenha o valor como
`https://widgetchat-five.vercel.app` para callbacks de autenticacao e outros fallbacks.
Nao use `http://localhost:3000` em variaveis de producao.

## Fluxo principal

- `/demo`: vitrine publica para portfolio com o widget incorporado.
- `/login`: cadastro e autenticação com Supabase Auth.
- `/dashboard`: configuração do bot, FAQ, snippet e analytics.
- `/api/widget-config`: configuração pública do widget por token.
- `/api/chat`: salva histórico, monta contexto com FAQ e chama Gemini.
- `/widget.js?token=...`: script vanilla JS para incorporar no site do cliente.

O snippet gerado no dashboard segue este formato:

```html
<script async src="https://seu-dominio.com/widget.js?token=TOKEN_DO_BOT"></script>
```

## Controles de demo

- Configure `NEXT_PUBLIC_DEMO_WIDGET_TOKEN` com o token de um bot real para a pagina `/demo`.
- No dashboard, use "Dominios permitidos" para restringir onde o widget pode chamar a API.
- O bot tambem tem limite diario de novas conversas e limite rapido por visitante/IP.
