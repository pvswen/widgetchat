"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSiteUrl } from "@/lib/env";
import { redirect } from "next/navigation";

function getSafeNext(formData: FormData) {
  const next = String(formData.get("next") ?? "/dashboard");
  return next.startsWith("/") ? next : "/dashboard";
}

function getCredentials(formData: FormData) {
  return {
    email: String(formData.get("email") ?? "").trim().toLowerCase(),
    password: String(formData.get("password") ?? ""),
  };
}

export async function signInAction(formData: FormData) {
  const { email, password } = getCredentials(formData);
  const next = getSafeNext(formData);

  if (!email || !password) {
    redirect("/login?error=Informe%20email%20e%20senha");
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    redirect(`/login?error=${encodeURIComponent(error.message)}`);
  }

  redirect(next);
}

export async function signUpAction(formData: FormData) {
  const { email, password } = getCredentials(formData);

  if (!email || password.length < 8) {
    redirect("/login?error=A%20senha%20precisa%20ter%20pelo%20menos%208%20caracteres");
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${getSiteUrl()}/auth/callback?next=/dashboard`,
    },
  });

  if (error) {
    redirect(`/login?error=${encodeURIComponent(error.message)}`);
  }

  if (data.session) {
    redirect("/dashboard");
  }

  redirect("/login?message=Cadastro%20criado.%20Confira%20seu%20email%20para%20confirmar%20a%20conta.");
}
