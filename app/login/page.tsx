import Image from "next/image";

import { signInAction, signUpAction } from "@/app/login/actions";

type LoginPageProps = {
  searchParams: Promise<{
    error?: string;
    message?: string;
    next?: string;
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const next = params.next?.startsWith("/") ? params.next : "/dashboard";

  return (
    <main className="min-h-screen bg-background px-5 py-6 text-foreground sm:px-6 lg:py-8">
      <section className="mx-auto grid min-h-[calc(100vh-4rem)] w-full max-w-6xl items-center gap-6 lg:grid-cols-[minmax(0,1fr)_430px]">
        <div className="grid gap-8 rounded-lg border border-line/90 bg-white/92 p-6 shadow-[0_18px_45px_rgba(21,26,23,0.07)]">
          <div>
          <div className="flex items-center gap-3">
            <Image
              src="/brand/widgetchat-mark.svg"
              alt="WidgetChat"
              width={96}
              height={96}
              className="size-12"
              priority
            />
            <span className="text-2xl font-semibold tracking-tight text-foreground">
              WidgetChat
            </span>
          </div>
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.16em] text-brand">
            Atendimento com IA
          </p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight md:text-5xl">
            Configure um chatbot de FAQ e incorpore em qualquer site.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-muted">
            O dashboard gera o snippet, salva histórico e usa Gemini para responder com base
            nas perguntas e respostas cadastradas.
          </p>
          </div>
          <div className="grid gap-3 text-sm sm:grid-cols-2">
            <div className="rounded-md border border-line bg-surface-soft p-4">
              <p className="text-lg font-semibold text-brand">01</p>
              <p className="mt-2 font-semibold">FAQ como base</p>
              <p className="mt-1 text-muted">Respostas controladas, sem depender de improviso.</p>
            </div>
            <div className="rounded-md border border-line bg-white p-4">
              <p className="text-lg font-semibold text-accent">02</p>
              <p className="mt-2 font-semibold">Snippet pronto</p>
              <p className="mt-1 text-muted">Um script para instalar o widget no site.</p>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-line/90 bg-white/95 p-6 shadow-[0_18px_45px_rgba(21,26,23,0.07)]">
          <div>
            <h2 className="text-xl font-semibold">Acessar dashboard</h2>
            <p className="mt-2 text-sm text-muted">
              Entre ou crie uma conta para configurar seu primeiro bot.
            </p>
          </div>

          {params.error ? (
            <p className="mt-5 rounded-md border border-[#f1b8b8] bg-[#fff4f4] px-3 py-2 text-sm text-danger">
              {params.error}
            </p>
          ) : null}

          {params.message ? (
            <p className="mt-5 rounded-md border border-[#b8dccd] bg-[#effaf5] px-3 py-2 text-sm text-brand-strong">
              {params.message}
            </p>
          ) : null}

          <form action={signInAction} className="mt-6 space-y-4">
            <input type="hidden" name="next" value={next} />
            <label className="block">
              <span className="text-sm font-medium text-foreground">Email</span>
              <input
                className="mt-1 h-11 w-full rounded-md border border-line bg-white px-3 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
                name="email"
                type="email"
                autoComplete="email"
                required
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-foreground">Senha</span>
              <input
                className="mt-1 h-11 w-full rounded-md border border-line bg-white px-3 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
                name="password"
                type="password"
                autoComplete="current-password"
                minLength={8}
                required
              />
            </label>
            <button className="h-11 w-full rounded-md bg-brand px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-strong">
              Entrar
            </button>
            <button
              formAction={signUpAction}
              className="h-11 w-full rounded-md border border-line bg-white px-4 text-sm font-semibold text-foreground shadow-sm transition hover:border-brand hover:text-brand"
            >
              Criar conta com os dados acima
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
