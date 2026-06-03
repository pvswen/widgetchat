"use server";

import { randomBytes } from "node:crypto";
import { parseAllowedDomains } from "@/lib/security/widget-access";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

const HEX_COLOR_RE = /^#[0-9A-Fa-f]{6}$/;

async function requireUser() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return { supabase, user };
}

function cleanText(value: FormDataEntryValue | null, fallback = "") {
  const text = String(value ?? "").trim();
  return text || fallback;
}

export async function createBotAction() {
  const { supabase, user } = await requireUser();

  const { error } = await supabase.from("bots").insert({
    user_id: user.id,
    name: "Assistente",
    color: "#1f7a5f",
    welcome_message: "Olá! Como posso ajudar?",
    widget_token: randomBytes(24).toString("hex"),
    allowed_domains: [],
    daily_session_limit: 100,
  });

  if (error) {
    redirect(`/dashboard?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/dashboard");
  redirect("/dashboard");
}

export async function updateBotAction(formData: FormData) {
  const { supabase } = await requireUser();
  const botId = cleanText(formData.get("bot_id"));
  const color = cleanText(formData.get("color"), "#1f7a5f");
  const dailySessionLimit = Number(formData.get("daily_session_limit") ?? 100);

  if (!botId) {
    redirect("/dashboard?error=Bot%20não%20encontrado");
  }

  if (!HEX_COLOR_RE.test(color)) {
    redirect("/dashboard?error=Cor%20inválida");
  }

  const { error } = await supabase
    .from("bots")
    .update({
      name: cleanText(formData.get("name"), "Assistente").slice(0, 80),
      color,
      welcome_message: cleanText(
        formData.get("welcome_message"),
        "Olá! Como posso ajudar?",
      ).slice(0, 240),
      allowed_domains: parseAllowedDomains(String(formData.get("allowed_domains") ?? "")),
      daily_session_limit: Number.isFinite(dailySessionLimit)
        ? Math.min(Math.max(Math.trunc(dailySessionLimit), 1), 1000)
        : 100,
    })
    .eq("id", botId);

  if (error) {
    redirect(`/dashboard?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/dashboard");
  redirect("/dashboard?message=Bot%20atualizado");
}

export async function addFaqAction(formData: FormData) {
  const { supabase } = await requireUser();
  const botId = cleanText(formData.get("bot_id"));
  const question = cleanText(formData.get("question")).slice(0, 500);
  const answer = cleanText(formData.get("answer")).slice(0, 2000);
  const order = Number(formData.get("order") ?? 0);

  if (!botId || !question || !answer) {
    redirect("/dashboard?error=Preencha%20pergunta%20e%20resposta");
  }

  const { error } = await supabase.from("faq_items").insert({
    bot_id: botId,
    question,
    answer,
    order: Number.isFinite(order) ? order : 0,
  });

  if (error) {
    redirect(`/dashboard?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/dashboard");
  redirect("/dashboard?message=FAQ%20adicionado");
}

export async function updateFaqAction(formData: FormData) {
  const { supabase } = await requireUser();
  const faqId = cleanText(formData.get("faq_id"));
  const botId = cleanText(formData.get("bot_id"));
  const question = cleanText(formData.get("question")).slice(0, 500);
  const answer = cleanText(formData.get("answer")).slice(0, 2000);
  const order = Number(formData.get("order") ?? 0);

  if (!faqId || !botId || !question || !answer) {
    redirect("/dashboard?error=Preencha%20pergunta%20e%20resposta");
  }

  const { error } = await supabase
    .from("faq_items")
    .update({
      question,
      answer,
      order: Number.isFinite(order) ? Math.trunc(order) : 0,
    })
    .eq("id", faqId)
    .eq("bot_id", botId);

  if (error) {
    redirect(`/dashboard?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/dashboard");
  redirect("/dashboard?message=FAQ%20atualizado");
}

export async function deleteFaqAction(formData: FormData) {
  const { supabase } = await requireUser();
  const faqId = cleanText(formData.get("faq_id"));
  const botId = cleanText(formData.get("bot_id"));

  if (!faqId || !botId) {
    redirect("/dashboard?error=FAQ%20não%20encontrado");
  }

  const { error } = await supabase.from("faq_items").delete().eq("id", faqId).eq("bot_id", botId);

  if (error) {
    redirect(`/dashboard?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/dashboard");
  redirect("/dashboard?message=FAQ%20removido");
}

export async function signOutAction() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/login");
}
