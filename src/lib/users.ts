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
