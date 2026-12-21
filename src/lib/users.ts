import { getSupabaseAdminClient } from "@/lib/supabase-admin";

export async function saveGoogleUser(user: {
  googleId: string;
  name: string | null;
  email: string;
}): Promise<void> {
  const name = user.name
    ? Array.from(user.name).slice(0, 120).join("")
    : null;
  const { error } = await getSupabaseAdminClient()
    .from("users")
    .upsert(
      {
        google_id: user.googleId,
        name,
        email: user.email,
      },
      { onConflict: "google_id", ignoreDuplicates: true },
    );

  if (error) {
    throw new Error(`Supabase user upsert failed: ${error.message}`);
  }
}

export async function markAccountOpenClicked(user: {
  userId: string;
  name: string | null;
  email: string;
}): Promise<void> {
  const supabase = getSupabaseAdminClient();
  const email = user.email.trim().toLowerCase();
  const { data: existing } = await supabase
    .from("users")
    .select("google_id")
    .eq("email", email)
    .maybeSingle();

  const googleId =
    existing && typeof existing.google_id === "string"
      ? existing.google_id
      : user.userId;
  const { error } = await supabase
    .from("users")
    .upsert(
      {
        google_id: googleId,
        name: user.name
          ? Array.from(user.name).slice(0, 120).join("")
          : null,
        email,
        account_open_clicked: true,
      },
      { onConflict: "google_id" },
    );

  if (error) {
    throw new Error(`Supabase account-open user update failed: ${error.message}`);
  }
}
