import { GoogleGenAI } from "@google/genai";
import { optionsResponse, widgetCorsHeaders } from "@/lib/http/cors";
import { getGeminiModel } from "@/lib/gemini/model";
import { requiredEnv } from "@/lib/env";
import { createSupabaseServiceClient } from "@/lib/supabase/service";
import type { ChatRole, Database } from "@/lib/supabase/types";
import type { SupabaseClient } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";

type BotRow = Pick<
  Database["public"]["Tables"]["bots"]["Row"],
  "id" | "name" | "widget_token"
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
  botId: string,
  visitorId: string,
  sessionId?: string,
) {
  if (sessionId) {
    const { data: existingSession } = await supabase
      .from("chat_sessions")
      .select("id")
      .eq("id", sessionId)
      .eq("bot_id", botId)
      .maybeSingle();

    if (existingSession) {
      return existingSession.id;
    }
  }

  const { data: session, error } = await supabase
    .from("chat_sessions")
    .insert({
      bot_id: botId,
      visitor_id: visitorId,
    })
    .select("id")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return session.id;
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

  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        role: "user",
        parts: [
          {
            text: [
              "Base de FAQ:",
              buildFaqContext(faqItems),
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
      .select("id,name,widget_token")
      .eq("widget_token", token)
      .maybeSingle();

    if (botError) {
      throw new Error(botError.message);
    }

    if (!bot) {
      return json({ error: "Bot não encontrado" }, 404);
    }

    const [{ data: faqItems }, sessionId] = await Promise.all([
      supabase
        .from("faq_items")
        .select("question,answer")
        .eq("bot_id", bot.id)
        .order("order", { ascending: true })
        .order("created_at", { ascending: true }),
      getOrCreateSession(supabase, bot.id, visitorId, body.sessionId),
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
    console.error("widgetchat_chat_error", error);
    return json({ error: "Não foi possível processar a mensagem agora" }, 500);
  }
}
