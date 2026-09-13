import Image from "next/image";
import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function SparklesIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
    </svg>
  );
}

function BotIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2 2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM4 11a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7zm5 4h.01m6 0h.01" />
    </svg>
  );
}

function ArrowRightIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
    </svg>
  );
}

function CheckIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function CodeIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
    </svg>
  );
}

function ZapIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  );
}

function MessageIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
    </svg>
  );
}

function CpuIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 3v2m6-2v2M9 19v2m6-2v2M3 9h2m-2 6h2m16-6h2m-2 6h2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
    </svg>
  );
}

function GlobeIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
    </svg>
  );
}

export default async function HomePage() {
  let user = null;

  try {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase.auth.getUser();
    user = data.user;
  } catch {
    // Ignora erro se variáveis de ambiente não estiverem presentes
  }

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-emerald-100 selection:text-brand-strong">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-line/80 bg-white/88 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-3">
            <Image
              src="/brand/widgetchat-mark.svg"
              alt="WidgetChat Logo"
              width={96}
              height={96}
              className="size-10 shrink-0"
              priority
            />
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold tracking-tight text-foreground">
                WidgetChat
              </span>
              <span className="rounded bg-surface-soft px-2 py-0.5 text-xs font-semibold text-brand">
                IA Gemini
              </span>
            </div>
          </Link>

          <nav className="flex items-center gap-3 sm:gap-4">
            <Link
              href="/demo"
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3.5 py-2 text-sm font-semibold text-foreground shadow-sm transition-all hover:border-brand hover:text-brand"
            >
              <SparklesIcon className="size-4 text-brand" />
              <span>Ver Demo</span>
            </Link>

            {user ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-brand-strong"
              >
                <span>Dashboard</span>
                <ArrowRightIcon className="size-4" />
              </Link>
            ) : (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-brand-strong"
              >
                <span>Acessar</span>
                <ArrowRightIcon className="size-4" />
              </Link>
            )}
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <main className="mx-auto flex max-w-7xl flex-col px-5 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/80 px-4 py-1.5 text-xs font-semibold text-brand">
            <SparklesIcon className="size-3.5" />
            <span>Atendimento Automatizado com Google Gemini 2.5 Flash</span>
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl sm:leading-tight lg:text-6xl">
            Adicione um atendente de IA ao seu site em{" "}
            <span className="bg-gradient-to-r from-brand to-emerald-600 bg-clip-text text-transparent">
              menos de 2 minutos
            </span>
          </h1>

          <p className="mt-6 text-lg leading-8 text-muted sm:text-xl">
            Treine seu chatbot com o FAQ e as regras da sua empresa, personalize o design
            e incorpore em qualquer página externa com uma única tag de script em JavaScript puro.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
            <Link
              href="/demo"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3.5 text-base font-semibold text-white shadow-md transition-all hover:bg-brand-strong hover:shadow-lg sm:w-auto"
            >
              <BotIcon className="size-5" />
              <span>Testar Demonstração ao Vivo</span>
            </Link>

            <Link
              href="/dashboard"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-white px-6 py-3.5 text-base font-semibold text-foreground shadow-sm transition-all hover:border-brand hover:text-brand sm:w-auto"
            >
              <span>Configurar Meu Chatbot</span>
              <ArrowRightIcon className="size-5" />
            </Link>
          </div>
        </div>

        {/* Live Mockup / Chat Preview Showcase */}
        <section className="mt-14 rounded-2xl border border-line bg-white/95 p-5 shadow-[0_24px_60px_rgba(21,26,23,0.08)] backdrop-blur sm:p-8">
          <div className="mb-6 flex flex-col gap-3 border-b border-line/70 pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="size-3 rounded-full bg-rose-500" />
              <div className="size-3 rounded-full bg-amber-500" />
              <div className="size-3 rounded-full bg-emerald-500" />
              <span className="ml-2 text-xs font-semibold uppercase tracking-wider text-muted">
                Simulação de Incorporação · Loja Virtual & FAQ
              </span>
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
              <ZapIcon className="size-3.5" />
              <span>Respostas em &lt; 1 segundo com Gemini 2.5 Flash</span>
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
            {/* Left: Code Snippet & Benefits */}
            <div className="flex flex-col justify-between">
              <div>
                <h3 className="text-xl font-bold text-foreground">
                  Como funciona a incorporação
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted">
                  Copie e cole a tag de script no rodapé de qualquer site WordPress, Shopify,
                  Webflow, HTML puro ou aplicação React/Next.js. O widget cuida de todo o resto:
                  sessão do visitante, histórico e comunicação segura com a API.
                </p>

                {/* Embed code snippet box */}
                <div className="mt-6 rounded-xl border border-line bg-[#0e1613] p-4 text-emerald-300">
                  <div className="flex items-center justify-between text-xs text-emerald-500">
                    <span className="flex items-center gap-1.5">
                      <CodeIcon className="size-4" /> Snippet de Incorporação
                    </span>
                    <span>HTML</span>
                  </div>
                  <pre className="mt-3 overflow-x-auto font-mono text-xs leading-5 text-emerald-200">
                    <code>{`<!-- WidgetChat Embed -->
<script
  async
  src="https://widgetchat-five.vercel.app/widget.js?token=SEU_TOKEN_AQUI"
></script>`}</code>
                  </pre>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3 pt-6 text-xs text-muted border-t border-line/60">
                <div className="flex items-center gap-2">
                  <CheckIcon className="size-4 text-brand" />
                  <span>Vanilla JS (zero dependências)</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckIcon className="size-4 text-brand" />
                  <span>Histórico gravado no Supabase</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckIcon className="size-4 text-brand" />
                  <span>Restrição por domínios</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckIcon className="size-4 text-brand" />
                  <span>Rate limit por IP nativo</span>
                </div>
              </div>
            </div>

            {/* Right: Floating Widget Mockup */}
            <div className="rounded-2xl border border-line bg-surface-soft/60 p-4">
              <div className="rounded-xl border border-line bg-white shadow-lg overflow-hidden">
                {/* Chat header */}
                <div className="bg-brand px-4 py-3 text-white flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="size-2.5 rounded-full bg-emerald-300 animate-pulse" />
                    <div>
                      <span className="block text-sm font-bold leading-none">Suporte IA</span>
                      <span className="text-[10px] text-white/80">Online agora</span>
                    </div>
                  </div>
                  <span className="text-xs bg-white/20 px-2 py-0.5 rounded font-medium">FAQ Bot</span>
                </div>

                {/* Chat conversation area */}
                <div className="p-4 space-y-3 bg-[#fafcfa] min-h-64 flex flex-col justify-end text-xs">
                  {/* Bot message */}
                  <div className="bg-surface-soft border border-line text-foreground p-3 rounded-2xl rounded-tl-sm max-w-[85%]">
                    Olá! Sou o assistente virtual. Como posso ajudar você com suas dúvidas sobre pedidos, entregas ou trocas?
                  </div>

                  {/* User message */}
                  <div className="bg-brand text-white p-3 rounded-2xl rounded-tr-sm max-w-[85%] self-end">
                    Qual é o prazo de entrega para São Paulo?
                  </div>

                  {/* Bot response */}
                  <div className="bg-surface-soft border border-line text-foreground p-3 rounded-2xl rounded-tl-sm max-w-[85%]">
                    Para capitais e região metropolitana de São Paulo, o prazo médio é de <strong>2 a 4 dias úteis</strong> após a aprovação do pagamento!
                  </div>
                </div>

                {/* Chat input footer */}
                <div className="border-t border-line p-2.5 bg-white flex items-center gap-2">
                  <span className="text-xs text-muted flex-1 px-2 py-1.5 bg-surface-soft rounded-md">
                    Escreva sua dúvida...
                  </span>
                  <span className="size-7 rounded-md bg-brand text-white flex items-center justify-center font-bold text-xs">
                    →
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Highlights */}
        <section className="mt-20">
          <div className="text-center">
            <h2 className="text-xs font-extrabold uppercase tracking-widest text-brand">
              Arquitetura e Recursos
            </h2>
            <p className="mt-2 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              Poder da IA generativa com total controle sobre o contexto
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-2xl border border-line bg-white p-6 shadow-sm transition hover:border-brand/40 hover:shadow-md">
              <div className="inline-flex size-12 items-center justify-center rounded-xl bg-emerald-50 text-brand">
                <MessageIcon className="size-6" />
              </div>
              <h3 className="mt-4 text-xl font-bold text-foreground">FAQ como Base de Conhecimento</h3>
              <p className="mt-2 text-sm leading-6 text-muted">
                Adicione suas perguntas e respostas. O Gemini utiliza estritamente esse material para responder com precisão cirúrgica sem inventar fatos.
              </p>
            </div>

            <div className="rounded-2xl border border-line bg-white p-6 shadow-sm transition hover:border-brand/40 hover:shadow-md">
              <div className="inline-flex size-12 items-center justify-center rounded-xl bg-emerald-50 text-brand">
                <CpuIcon className="size-6" />
              </div>
              <h3 className="mt-4 text-xl font-bold text-foreground">Google Gemini 2.5 Flash</h3>
              <p className="mt-2 text-sm leading-6 text-muted">
                Modelo de última geração via SDK oficial `@google/genai`, entregando respostas em frações de segundo com excelente compreensão contextual.
              </p>
            </div>

            <div className="rounded-2xl border border-line bg-white p-6 shadow-sm transition hover:border-brand/40 hover:shadow-md">
              <div className="inline-flex size-12 items-center justify-center rounded-xl bg-emerald-50 text-brand">
                <GlobeIcon className="size-6" />
              </div>
              <h3 className="mt-4 text-xl font-bold text-foreground">Segurança & Restrição de Domínio</h3>
              <p className="mt-2 text-sm leading-6 text-muted">
                Restrinja os domínios onde o script pode ser executado para evitar uso indevido da sua cota de IA, além de rate limiting integrado.
              </p>
            </div>
          </div>
        </section>

        {/* CTA Card */}
        <section className="mt-20 rounded-2xl border border-line bg-surface-soft/60 p-8 text-center sm:p-12">
          <h3 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Pronto para colocar seu chatbot de IA no ar?
          </h3>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-muted">
            Veja como o widget funciona na prática ou abra o dashboard para criar e personalizar o seu.
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/demo"
              className="inline-flex items-center gap-2 rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-white shadow transition-all hover:bg-brand-strong"
            >
              <BotIcon className="size-4" />
              <span>Ver Demonstração ao Vivo</span>
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-6 py-3 text-sm font-semibold text-foreground shadow-sm transition-all hover:border-brand hover:text-brand"
            >
              <span>Acessar Painel de Controle</span>
              <ArrowRightIcon className="size-4" />
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-line bg-white py-8 text-center text-xs text-muted">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} WidgetChat · Desenvolvido por Pedro Vinícius</p>
          <p className="mt-1">
            Plataforma SaaS de chatbot com IA integrada via Google Gemini API e Supabase PostgreSQL.
          </p>
        </div>
      </footer>
    </div>
  );
}
