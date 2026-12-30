import "server-only";
import { DEFAULT_TIME_ZONE } from "@/config/app";
import { requireUser } from "@/lib/auth/require-user";
import { createClient } from "@/lib/supabase/server";

export async function getProfile() {
  const user = await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("weekly_goal, timezone")
    .eq("user_id", user.id)
    .single();

  if (error) throw new Error("Failed to get profile", { cause: error });
  return {
    weeklyGoal: data.weekly_goal,
    timeZone: data.timezone ?? DEFAULT_TIME_ZONE,
  };
}
