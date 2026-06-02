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
GEMINI_MODEL=gemini-1.5-flash
```

3. Execute `supabase/schema.sql` no SQL Editor do Supabase.

4. Rode o app:

```bash
npm run dev
```

## Fluxo principal

- `/login`: cadastro e autenticação com Supabase Auth.
- `/dashboard`: configuração do bot, FAQ, snippet e analytics.
- `/api/widget-config`: configuração pública do widget por token.
- `/api/chat`: salva histórico, monta contexto com FAQ e chama Gemini.
- `/widget.js?token=...`: script vanilla JS para incorporar no site do cliente.

O snippet gerado no dashboard segue este formato:

```html
<script async src="https://seu-dominio.com/widget.js?token=TOKEN_DO_BOT"></script>
```
