import Image from "next/image";
import Link from "next/link";
import Script from "next/script";

const demoToken = process.env.NEXT_PUBLIC_DEMO_WIDGET_TOKEN;

export default function DemoPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="border-b border-line/80 bg-white/88 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Image
              src="/brand/widgetchat-mark.svg"
              alt="WidgetChat"
              width={96}
              height={96}
              className="size-11"
              priority
            />
            <span className="text-lg font-semibold tracking-tight">WidgetChat</span>
          </div>
          <Link
            className="h-10 rounded-md border border-line bg-white px-4 py-2 text-sm font-semibold shadow-sm transition hover:border-brand hover:text-brand"
            href="/dashboard"
          >
            Abrir dashboard
          </Link>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl gap-8 px-5 py-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_420px] lg:py-14">
        <div className="rounded-lg border border-line/90 bg-white/95 p-6 shadow-[0_18px_45px_rgba(21,26,23,0.07)]">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">
            Demo pública
          </p>
          <h1 className="mt-3 max-w-3xl text-4xl font-semibold leading-tight tracking-tight md:text-5xl">
            Chatbot de FAQ incorporado em um site realista.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-muted">
            Esta página simula o site de um cliente. O botão flutuante no canto inferior
            carrega o mesmo `widget.js` usado pelos snippets gerados no dashboard.
          </p>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {[
              ["01", "Configuração", "Nome, cor e saudação no dashboard."],
              ["02", "FAQ", "Perguntas e respostas viram contexto do Gemini."],
              ["03", "Histórico", "Conversas e perguntas ficam salvas no Supabase."],
            ].map(([number, title, text]) => (
              <div key={number} className="rounded-md border border-line bg-surface-soft p-4">
                <p className="text-lg font-semibold text-brand">{number}</p>
                <p className="mt-2 font-semibold">{title}</p>
                <p className="mt-1 text-sm leading-6 text-muted">{text}</p>
              </div>
            ))}
          </div>
        </div>

        <aside className="space-y-4">
          <div className="rounded-lg border border-line/90 bg-white/95 p-5 shadow-[0_18px_45px_rgba(21,26,23,0.07)]">
            <h2 className="text-xl font-semibold">Loja Exemplo</h2>
            <p className="mt-2 text-sm leading-6 text-muted">
              Produto fictício para testar perguntas de entrega, troca, garantia e suporte.
            </p>
            <div className="mt-5 rounded-md border border-line bg-surface-soft p-4">
              <p className="text-sm font-semibold">Perguntas para testar</p>
              <ul className="mt-3 space-y-2 text-sm text-muted">
                <li>Qual é o prazo de entrega?</li>
                <li>Como faço uma troca?</li>
                <li>Vocês têm garantia?</li>
              </ul>
            </div>
          </div>

          {!demoToken ? (
            <div className="rounded-lg border border-[#efc2b5] bg-[#fff8f3] p-5 text-sm leading-6 text-[#8f3a16]">
              Defina `NEXT_PUBLIC_DEMO_WIDGET_TOKEN` na Vercel para carregar o widget real nesta demo.
            </div>
          ) : null}
        </aside>
      </section>

      {demoToken ? <Script async src={`/widget.js?token=${demoToken}`} strategy="afterInteractive" /> : null}
    </main>
  );
}
