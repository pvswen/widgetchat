import { GoogleGenAI } from "@google/genai";
import { optionsResponse, widgetCorsHeaders } from "@/lib/http/cors";
import { getGeminiModel } from "@/lib/gemini/model";
import { requiredEnv } from "@/lib/env";
import { getRequestOrigin, isOriginAllowed } from "@/lib/security/widget-access";
import { createSupabaseServiceClient } from "@/lib/supabase/service";
import type { ChatRole, Database } from "@/lib/supabase/types";
import type { SupabaseClient } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";

type BotRow = Pick<
  Database["public"]["Tables"]["bots"]["Row"],
  "id" | "name" | "widget_token" | "allowed_domains" | "daily_session_limit"
>;
type FaqRow = Pick<Database["public"]["Tables"]["faq_items"]["Row"], "question" | "answer">;
type RecentMessage = {
  role: ChatRole;
  content: string;
};

type ChatRequestBody = {
  token?: string;
  visitorId?: string;
  sessionId?: string;
  message?: string;
};

type RateLimitEntry = {
  count: number;
  resetAt: number;
};

const burstLimitStore = new Map<string, RateLimitEntry>();
const BURST_WINDOW_MS = 60_000;
const BURST_MAX_MESSAGES = 8;

class PublicChatError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function OPTIONS() {
  return optionsResponse();
}

function json(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: widgetCorsHeaders,
  });
}

function parseBody(body: unknown): ChatRequestBody {
  if (!body || typeof body !== "object") {
    return {};
  }

  return body as ChatRequestBody;
}

async function getOrCreateSession(
  supabase: SupabaseClient<Database>,
  bot: BotRow,
  visitorId: string,
  sessionId?: string,
) {
  if (sessionId) {
    const { data: existingSession } = await supabase
      .from("chat_sessions")
      .select("id")
      .eq("id", sessionId)
      .eq("bot_id", bot.id)
      .eq("visitor_id", visitorId)
      .maybeSingle();

    if (existingSession) {
      return existingSession.id;
    }
  }

  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count, error: countError } = await supabase
    .from("chat_sessions")
    .select("id", { count: "exact", head: true })
    .eq("bot_id", bot.id)
    .gte("created_at", since);

  if (countError) {
    throw new Error(countError.message);
  }

  if ((count ?? 0) >= bot.daily_session_limit) {
    throw new PublicChatError(
      429,
      "Este bot atingiu o limite diário de novas conversas.",
    );
  }

  const { data: session, error } = await supabase
    .from("chat_sessions")
    .insert({
      bot_id: bot.id,
      visitor_id: visitorId,
    })
    .select("id")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return session.id;
}

function getClientIp(request: NextRequest) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}

function assertBurstLimit(botId: string, visitorId: string, request: NextRequest) {
  const now = Date.now();
  const key = `${botId}:${visitorId}:${getClientIp(request)}`;
  const current = burstLimitStore.get(key);

  if (!current || current.resetAt <= now) {
    burstLimitStore.set(key, {
      count: 1,
      resetAt: now + BURST_WINDOW_MS,
    });
    return;
  }

  if (current.count >= BURST_MAX_MESSAGES) {
    throw new PublicChatError(429, "Muitas mensagens em pouco tempo. Tente novamente em instantes.");
  }

  current.count += 1;
}

function buildFaqContext(faqItems: FaqRow[]) {
  if (!faqItems.length) {
    return "Nenhum item de FAQ foi cadastrado para este bot.";
  }

  return faqItems
    .map((item, index) => {
      return [
        `FAQ ${index + 1}`,
        `Pergunta: ${item.question}`,
        `Resposta: ${item.answer}`,
      ].join("\n");
    })
    .join("\n\n");
}

function selectRelevantFaqItems(faqItems: FaqRow[], message: string) {
  const terms = new Set(
    message
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .split(/[^a-z0-9]+/i)
      .filter((term) => term.length >= 3),
  );

  if (!terms.size) {
    return faqItems.slice(0, 8);
  }

  return faqItems
    .map((item, index) => {
      const searchable = `${item.question} ${item.answer}`
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
      const score = Array.from(terms).reduce((total, term) => {
        return total + (searchable.includes(term) ? 1 : 0);
      }, 0);

      return { item, index, score };
    })
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, 8)
    .map((entry) => entry.item);
}

function buildHistory(messages: RecentMessage[]) {
  if (!messages.length) {
    return "Sem histórico anterior.";
  }

  return messages
    .map((message) => {
      const label = message.role === "assistant" ? "Assistente" : "Visitante";
      return `${label}: ${message.content}`;
    })
    .join("\n");
}

async function generateReply(bot: BotRow, faqItems: FaqRow[], history: RecentMessage[], message: string) {
  const ai = new GoogleGenAI({ apiKey: requiredEnv("GEMINI_API_KEY") });
  const model = getGeminiModel();
  const selectedFaqItems = selectRelevantFaqItems(faqItems, message);

  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        role: "user",
        parts: [
          {
            text: [
              "Base de FAQ:",
              buildFaqContext(selectedFaqItems),
              "",
              "Histórico recente:",
              buildHistory(history),
              "",
              `Pergunta atual do visitante: ${message}`,
            ].join("\n"),
          },
        ],
      },
    ],
    config: {
      temperature: 0.2,
      systemInstruction: [
        `Você é ${bot.name}, um atendente de suporte de um site.`,
        "Responda em português brasileiro.",
        "Use a base de FAQ como fonte principal.",
        "Se a resposta não estiver na FAQ, diga que não encontrou essa informação e sugira contato com o suporte.",
        "Seja direto, educado e útil. Não invente políticas, preços ou prazos.",
      ].join(" "),
    },
  });

  return response.text?.trim() || "Não consegui gerar uma resposta agora.";
}

export async function POST(request: NextRequest) {
  let body: ChatRequestBody;

  try {
    body = parseBody(await request.json());
  } catch {
    return json({ error: "JSON inválido" }, 400);
  }

  const token = body.token?.trim();
  const message = body.message?.trim().slice(0, 2000);
  const visitorId = body.visitorId?.trim().slice(0, 120) || crypto.randomUUID();

  if (!token || !message) {
    return json({ error: "Token e mensagem são obrigatórios" }, 400);
  }

  try {
    const supabase = createSupabaseServiceClient();
    const { data: bot, error: botError } = await supabase
      .from("bots")
      .select("id,name,widget_token,allowed_domains,daily_session_limit")
      .eq("widget_token", token)
      .maybeSingle();

    if (botError) {
      throw new Error(botError.message);
    }

    if (!bot) {
      return json({ error: "Bot não encontrado" }, 404);
    }

    if (!isOriginAllowed(bot.allowed_domains, getRequestOrigin(request))) {
      return json({ error: "Domínio não autorizado para este widget" }, 403);
    }

    assertBurstLimit(bot.id, visitorId, request);

    const [{ data: faqItems }, sessionId] = await Promise.all([
      supabase
        .from("faq_items")
        .select("question,answer")
        .eq("bot_id", bot.id)
        .order("order", { ascending: true })
        .order("created_at", { ascending: true }),
      getOrCreateSession(supabase, bot, visitorId, body.sessionId),
    ]);

    const { error: userMessageError } = await supabase.from("chat_messages").insert({
      session_id: sessionId,
      role: "user",
      content: message,
    });

    if (userMessageError) {
      throw new Error(userMessageError.message);
    }

    const { data: recentMessages } = await supabase
      .from("chat_messages")
      .select("role,content")
      .eq("session_id", sessionId)
      .order("created_at", { ascending: false })
      .limit(8);

    const history = (recentMessages ?? []).reverse();
    const reply = await generateReply(bot, faqItems ?? [], history, message);

    const { error: assistantMessageError } = await supabase.from("chat_messages").insert({
      session_id: sessionId,
      role: "assistant",
      content: reply,
    });

    if (assistantMessageError) {
      throw new Error(assistantMessageError.message);
    }

    return json({
      reply,
      sessionId,
      visitorId,
    });
  } catch (error) {
    if (error instanceof PublicChatError) {
      return json({ error: error.message }, error.status);
    }

    console.error("widgetchat_chat_error", error);
    return json({ error: "Não foi possível processar a mensagem agora" }, 500);
  }
}
