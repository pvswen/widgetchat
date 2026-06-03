import {
  addFaqAction,
  createBotAction,
  deleteFaqAction,
  signOutAction,
  updateBotAction,
  updateFaqAction,
} from "@/app/dashboard/actions";
import { CopyButton } from "@/app/dashboard/copy-button";
import { getGeminiModel } from "@/lib/gemini/model";
import { getSiteUrl } from "@/lib/env";
import { formatAllowedDomains } from "@/lib/security/widget-access";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/types";
import { headers } from "next/headers";
import Image from "next/image";
import { redirect } from "next/navigation";

type Bot = Database["public"]["Tables"]["bots"]["Row"];
type FaqItem = Database["public"]["Tables"]["faq_items"]["Row"];
type ChatSession = Pick<
  Database["public"]["Tables"]["chat_sessions"]["Row"],
  "id" | "visitor_id" | "created_at"
>;
type ChatMessage = Pick<
  Database["public"]["Tables"]["chat_messages"]["Row"],
  "session_id" | "content" | "created_at"
>;

type DashboardPageProps = {
  searchParams: Promise<{
    error?: string;
    message?: string;
  }>;
};

function getTopQuestions(messages: ChatMessage[]) {
  const grouped = new Map<string, { label: string; count: number }>();

  for (const message of messages) {
    const label = message.content.trim().replace(/\s+/g, " ");
    const key = label.toLocaleLowerCase("pt-BR");

    if (!key) {
      continue;
    }

    const current = grouped.get(key);
    grouped.set(key, {
      label: current?.label ?? label,
      count: (current?.count ?? 0) + 1,
    });
  }

  return Array.from(grouped.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(value));
}

async function getOrigin() {
  const headerStore = await headers();
  const forwardedHost = headerStore.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = forwardedHost ?? headerStore.get("host")?.split(",")[0]?.trim();
  const forwardedProto = headerStore.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const protocol = forwardedProto ?? (host?.startsWith("localhost") ? "http" : "https");

  return host ? `${protocol}://${host}` : getSiteUrl();
}

async function getDashboardData(bot: Bot) {
  const supabase = await createSupabaseServerClient();

  const [{ data: faqItems }, { data: sessions, count: totalChats }] = await Promise.all([
    supabase
      .from("faq_items")
      .select("*")
      .eq("bot_id", bot.id)
      .order("order", { ascending: true })
      .order("created_at", { ascending: true }),
    supabase
      .from("chat_sessions")
      .select("id,visitor_id,created_at", { count: "exact" })
      .eq("bot_id", bot.id)
      .order("created_at", { ascending: false })
      .limit(500),
  ]);

  const typedSessions = (sessions ?? []) as ChatSession[];
  const sessionIds = typedSessions.map((session) => session.id);
  const { data: userMessages, count: userMessageCount } = sessionIds.length
    ? await supabase
        .from("chat_messages")
        .select("session_id,content,created_at", { count: "exact" })
        .eq("role", "user")
        .in("session_id", sessionIds)
        .order("created_at", { ascending: false })
        .limit(500)
    : { data: [], count: 0 };

  const since = Date.now() - 24 * 60 * 60 * 1000;
  const typedUserMessages = (userMessages ?? []) as ChatMessage[];

  return {
    faqItems: faqItems ?? [],
    totalChats: totalChats ?? 0,
    chatsToday: typedSessions.filter((session) => new Date(session.created_at).getTime() >= since).length,
    userMessageCount: userMessageCount ?? 0,
    recentQuestions: typedUserMessages.slice(0, 6),
    topQuestions: getTopQuestions(typedUserMessages),
  };
}

function EmptyBotState() {
  return (
    <section className="mx-auto mt-10 max-w-2xl rounded-lg border border-line/90 bg-white/95 p-8 shadow-[0_18px_45px_rgba(21,26,23,0.07)]">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">
        Primeiro bot
      </p>
      <h1 className="mt-3 text-3xl font-semibold">Crie a configuração inicial do WidgetChat.</h1>
      <p className="mt-4 leading-7 text-muted">
        Depois disso, o dashboard libera FAQ, snippet, histórico e analytics.
      </p>
      <form action={createBotAction} className="mt-6">
        <button className="h-11 rounded-md bg-brand px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-strong">
          Criar bot
        </button>
      </form>
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg border border-line/90 bg-white/95 p-5 shadow-[0_18px_45px_rgba(21,26,23,0.06)]">
      <p className="text-sm font-medium text-muted">{label}</p>
      <p className="mt-2 text-3xl font-semibold">{value}</p>
    </div>
  );
}

function WidgetPreview({ bot }: { bot: Bot }) {
  return (
    <section className="rounded-lg border border-line/90 bg-white/95 p-5 shadow-[0_18px_45px_rgba(21,26,23,0.06)]">
      <h2 className="text-xl font-semibold">Preview</h2>
      <div className="mt-4 overflow-hidden rounded-lg border border-line bg-surface-soft">
        <div
          className="flex items-center justify-between px-4 py-3 text-white"
          style={{ backgroundColor: bot.color }}
        >
          <div>
            <p className="text-sm font-semibold">{bot.name}</p>
            <p className="text-xs opacity-85">Online</p>
          </div>
          <span className="grid size-8 place-items-center rounded-md border border-white/25 bg-white/15 text-xl">
            ×
          </span>
        </div>
        <div className="space-y-3 p-4">
          <p className="max-w-[86%] rounded-md border border-line bg-white p-3 text-sm leading-6 text-foreground shadow-sm">
            {bot.welcome_message}
          </p>
          <p
            className="ml-auto max-w-[82%] rounded-md p-3 text-sm leading-6 text-white shadow-sm"
            style={{ backgroundColor: bot.color }}
          >
            Qual é o prazo de entrega?
          </p>
        </div>
        <div className="grid grid-cols-[1fr_auto] gap-2 border-t border-line bg-white p-3">
          <div className="h-10 rounded-md border border-line bg-white px-3 py-2 text-sm text-muted">
            Digite sua mensagem
          </div>
          <div className="grid h-10 place-items-center rounded-md bg-foreground px-3 text-sm font-semibold text-white">
            Enviar
          </div>
        </div>
      </div>
    </section>
  );
}

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const params = await searchParams;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: bots } = await supabase
    .from("bots")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true })
    .limit(1);

  const bot = bots?.[0] ?? null;
  const origin = await getOrigin();

  const data = bot
    ? await getDashboardData(bot)
    : {
        faqItems: [] as FaqItem[],
        totalChats: 0,
        chatsToday: 0,
        userMessageCount: 0,
        recentQuestions: [] as ChatMessage[],
        topQuestions: [] as ReturnType<typeof getTopQuestions>,
      };

  const snippet = bot
    ? `<script async src="${origin}/widget.js?token=${bot.widget_token}"></script>`
    : "";

  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="border-b border-line/80 bg-white/88 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Image
              src="/brand/widgetchat-mark.svg"
              alt="WidgetChat"
              width={96}
              height={96}
              className="size-12 shrink-0"
              priority
            />
            <div>
              <p className="text-lg font-semibold tracking-tight">WidgetChat</p>
              <p className="text-sm text-muted">{user.email}</p>
            </div>
          </div>
          <form action={signOutAction}>
            <button className="h-10 rounded-md border border-line bg-white px-3 text-sm font-semibold shadow-sm transition hover:border-brand hover:text-brand">
              Sair
            </button>
          </form>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-6">
        {params.error ? (
          <p className="mb-5 rounded-md border border-[#f1b8b8] bg-[#fff4f4] px-3 py-2 text-sm text-danger">
            {params.error}
          </p>
        ) : null}

        {params.message ? (
          <p className="mb-5 rounded-md border border-[#b8dccd] bg-[#effaf5] px-3 py-2 text-sm text-brand-strong">
            {params.message}
          </p>
        ) : null}

        {!bot ? (
          <EmptyBotState />
        ) : (
          <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4 rounded-lg border border-line/90 bg-white/92 p-5 shadow-[0_18px_45px_rgba(21,26,23,0.07)]">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">
                  Bot ativo
                </p>
                <h1 className="mt-2 text-3xl font-semibold tracking-tight">{bot.name}</h1>
                <p className="mt-2 text-muted">Dashboard do bot e widget público.</p>
              </div>
              <div
                className="h-12 w-12 rounded-md border border-black/10 shadow-inner"
                style={{ backgroundColor: bot.color }}
                aria-label="Cor atual do bot"
              />
            </div>

            <section className="grid gap-4 md:grid-cols-4">
              <Metric label="Chats" value={data.totalChats} />
              <Metric label="Chats 24h" value={data.chatsToday} />
              <Metric label="Mensagens" value={data.userMessageCount} />
              <Metric label="Itens de FAQ" value={data.faqItems.length} />
            </section>

            <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
              <div className="space-y-6">
                <section className="rounded-lg border border-line/90 bg-white/95 p-5 shadow-[0_18px_45px_rgba(21,26,23,0.06)]">
                  <h2 className="text-xl font-semibold">Configuração</h2>
                  <form action={updateBotAction} className="mt-5 grid gap-4">
                    <input type="hidden" name="bot_id" value={bot.id} />
                    <label className="block">
                      <span className="text-sm font-medium text-foreground">Nome do bot</span>
                      <input
                        className="mt-1 h-11 w-full rounded-md border border-line bg-white px-3 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
                        name="name"
                        defaultValue={bot.name}
                        maxLength={80}
                        required
                      />
                    </label>
                    <label className="block">
                      <span className="text-sm font-medium text-foreground">Cor</span>
                      <input
                        className="mt-1 h-11 w-24 rounded-md border border-line bg-white px-2 py-1"
                        name="color"
                        type="color"
                        defaultValue={bot.color}
                        required
                      />
                    </label>
                    <label className="block">
                      <span className="text-sm font-medium text-foreground">Mensagem de boas-vindas</span>
                      <textarea
                        className="mt-1 min-h-24 w-full rounded-md border border-line bg-white px-3 py-2 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
                        name="welcome_message"
                        defaultValue={bot.welcome_message}
                        maxLength={240}
                        required
                      />
                    </label>
                    <label className="block">
                      <span className="text-sm font-medium text-foreground">Domínios permitidos</span>
                      <textarea
                        className="mt-1 min-h-20 w-full rounded-md border border-line bg-white px-3 py-2 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
                        name="allowed_domains"
                        defaultValue={formatAllowedDomains(bot.allowed_domains)}
                        placeholder={"seudominio.com\nwww.seudominio.com"}
                      />
                      <span className="mt-1 block text-xs leading-5 text-muted">
                        Deixe vazio para aceitar qualquer site. Use um domínio por linha.
                      </span>
                    </label>
                    <label className="block">
                      <span className="text-sm font-medium text-foreground">Limite diário de novas conversas</span>
                      <input
                        className="mt-1 h-11 w-36 rounded-md border border-line bg-white px-3 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
                        name="daily_session_limit"
                        type="number"
                        min={1}
                        max={1000}
                        defaultValue={bot.daily_session_limit}
                        required
                      />
                    </label>
                    <button className="h-11 w-fit rounded-md bg-brand px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-strong">
                      Salvar configuração
                    </button>
                  </form>
                </section>

                <section className="rounded-lg border border-line/90 bg-white/95 p-5 shadow-[0_18px_45px_rgba(21,26,23,0.06)]">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-xl font-semibold">FAQ</h2>
                    <p className="text-sm text-muted">{data.faqItems.length} itens</p>
                  </div>

                  <form action={addFaqAction} className="mt-5 grid gap-4">
                    <input type="hidden" name="bot_id" value={bot.id} />
                    <input type="hidden" name="order" value={data.faqItems.length + 1} />
                    <label className="block">
                      <span className="text-sm font-medium text-foreground">Pergunta</span>
                      <input
                        className="mt-1 h-11 w-full rounded-md border border-line bg-white px-3 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
                        name="question"
                        maxLength={500}
                        required
                      />
                    </label>
                    <label className="block">
                      <span className="text-sm font-medium text-foreground">Resposta</span>
                      <textarea
                        className="mt-1 min-h-28 w-full rounded-md border border-line bg-white px-3 py-2 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
                        name="answer"
                        maxLength={2000}
                        required
                      />
                    </label>
                    <button className="h-11 w-fit rounded-md bg-brand px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-strong">
                      Adicionar FAQ
                    </button>
                  </form>

                  <div className="mt-6 divide-y divide-line">
                    {data.faqItems.length ? (
                      data.faqItems.map((item) => (
                        <article key={item.id} className="grid gap-3 py-4">
                          <form action={updateFaqAction} className="grid gap-3">
                            <input type="hidden" name="faq_id" value={item.id} />
                            <input type="hidden" name="bot_id" value={bot.id} />
                            <div className="grid gap-3 md:grid-cols-[96px_1fr]">
                              <label className="block">
                                <span className="text-xs font-medium text-muted">Ordem</span>
                                <input
                                  className="mt-1 h-10 w-full rounded-md border border-line bg-white px-3 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
                                  name="order"
                                  type="number"
                                  defaultValue={item.order}
                                />
                              </label>
                              <label className="block">
                                <span className="text-xs font-medium text-muted">Pergunta</span>
                                <input
                                  className="mt-1 h-10 w-full rounded-md border border-line bg-white px-3 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
                                  name="question"
                                  defaultValue={item.question}
                                  maxLength={500}
                                  required
                                />
                              </label>
                            </div>
                            <label className="block">
                              <span className="text-xs font-medium text-muted">Resposta</span>
                              <textarea
                                className="mt-1 min-h-24 w-full rounded-md border border-line bg-white px-3 py-2 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
                                name="answer"
                                defaultValue={item.answer}
                                maxLength={2000}
                                required
                              />
                            </label>
                            <button className="h-10 w-fit rounded-md border border-line bg-white px-3 text-sm font-semibold text-foreground shadow-sm transition hover:border-brand hover:text-brand">
                              Salvar FAQ
                            </button>
                          </form>
                          <form action={deleteFaqAction}>
                            <input type="hidden" name="faq_id" value={item.id} />
                            <input type="hidden" name="bot_id" value={bot.id} />
                            <button className="h-10 rounded-md border border-[#efc2b5] bg-white px-3 text-sm font-semibold text-[#9d3423] transition hover:bg-[#fff4ef]">
                              Remover
                            </button>
                          </form>
                        </article>
                      ))
                    ) : (
                      <p className="py-6 text-sm text-muted">Nenhum item cadastrado.</p>
                    )}
                  </div>
                </section>
              </div>

              <aside className="space-y-6">
                <WidgetPreview bot={bot} />

                <section className="rounded-lg border border-line/90 bg-white/95 p-5 shadow-[0_18px_45px_rgba(21,26,23,0.06)]">
                  <h2 className="text-xl font-semibold">Operação</h2>
                  <div className="mt-4 space-y-3 text-sm">
                    <div className="flex items-center justify-between gap-3 rounded-md border border-line bg-surface-soft p-3">
                      <span className="text-muted">Modelo</span>
                      <span className="font-semibold">{getGeminiModel()}</span>
                    </div>
                    <div className="flex items-center justify-between gap-3 rounded-md border border-line bg-white p-3">
                      <span className="text-muted">Domínios</span>
                      <span className="font-semibold">
                        {bot.allowed_domains.length ? bot.allowed_domains.length : "Todos"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3 rounded-md border border-line bg-white p-3">
                      <span className="text-muted">Limite diário</span>
                      <span className="font-semibold">{bot.daily_session_limit}</span>
                    </div>
                  </div>
                </section>

                <section className="rounded-lg border border-line/90 bg-white/95 p-5 shadow-[0_18px_45px_rgba(21,26,23,0.06)]">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="text-xl font-semibold">Snippet</h2>
                    <CopyButton value={snippet} />
                  </div>
                  <pre className="mt-4 overflow-x-auto rounded-md bg-[#151a17] p-4 text-sm leading-6 text-[#f4f8f4] shadow-inner">
                    <code>{snippet}</code>
                  </pre>
                </section>

                <section className="rounded-lg border border-line/90 bg-white/95 p-5 shadow-[0_18px_45px_rgba(21,26,23,0.06)]">
                  <h2 className="text-xl font-semibold">Perguntas frequentes</h2>
                  <div className="mt-4 space-y-3">
                    {data.topQuestions.length ? (
                      data.topQuestions.map((question) => (
                        <div
                          key={question.label}
                          className="rounded-md border border-line bg-surface-soft p-3"
                        >
                          <p className="text-sm font-medium">{question.label}</p>
                          <p className="mt-1 text-xs text-muted">{question.count} ocorrências</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-muted">Sem perguntas registradas ainda.</p>
                    )}
                  </div>
                </section>

                <section className="rounded-lg border border-line/90 bg-white/95 p-5 shadow-[0_18px_45px_rgba(21,26,23,0.06)]">
                  <h2 className="text-xl font-semibold">Perguntas recentes</h2>
                  <div className="mt-4 space-y-3">
                    {data.recentQuestions.length ? (
                      data.recentQuestions.map((question) => (
                        <div
                          key={`${question.session_id}-${question.created_at}-${question.content}`}
                          className="rounded-md border border-line bg-white p-3"
                        >
                          <p className="text-sm font-medium">{question.content}</p>
                          <p className="mt-1 text-xs text-muted">{formatDateTime(question.created_at)}</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-muted">Sem histórico de perguntas ainda.</p>
                    )}
                  </div>
                </section>
              </aside>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
