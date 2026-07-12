"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function updateDisplayName(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  const displayName = String(formData.get("display_name") ?? "").trim();

  const { error } = await supabase
    .from("profiles")
    .upsert({ id: user.id, display_name: displayName });

  if (error) {
    redirect(`/profil?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/profil");
  redirect("/profil?message=enregistre");
}
