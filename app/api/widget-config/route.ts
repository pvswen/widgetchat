import { optionsResponse, widgetCorsHeaders } from "@/lib/http/cors";
import { getRequestOrigin, isOriginAllowed } from "@/lib/security/widget-access";
import { createSupabaseServiceClient } from "@/lib/supabase/service";
import { NextResponse, type NextRequest } from "next/server";

export async function OPTIONS() {
  return optionsResponse();
}

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token")?.trim();

  if (!token) {
    return NextResponse.json(
      { error: "Token ausente" },
      { status: 400, headers: widgetCorsHeaders },
    );
  }

  const supabase = createSupabaseServiceClient();
  const { data: bot, error } = await supabase
    .from("bots")
    .select("name,color,welcome_message,allowed_domains,daily_session_limit")
    .eq("widget_token", token)
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: "Erro ao carregar bot" },
      { status: 500, headers: widgetCorsHeaders },
    );
  }

  if (!bot) {
    return NextResponse.json(
      { error: "Bot não encontrado" },
      { status: 404, headers: widgetCorsHeaders },
    );
  }

  if (!isOriginAllowed(bot.allowed_domains, getRequestOrigin(request))) {
    return NextResponse.json(
      { error: "Domínio não autorizado para este widget" },
      { status: 403, headers: widgetCorsHeaders },
    );
  }

  return NextResponse.json(
    {
      name: bot.name,
      color: bot.color,
      welcomeMessage: bot.welcome_message,
      dailySessionLimit: bot.daily_session_limit,
    },
    { headers: widgetCorsHeaders },
  );
}
