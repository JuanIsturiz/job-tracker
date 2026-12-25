import "server-only";
import { requireUser } from "@/lib/auth/require-user";
import { createClient } from "@/lib/supabase/server";
import type { EventFormData } from "@/lib/applications/event-form-schema";

export async function listApplicationEvents(applicationId: string) {
  await requireUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("application_events")
    .select("id, type, occurred_at, notes")
    .eq("application_id", applicationId)
    .order("occurred_at", { ascending: true })
    .order("created_at", { ascending: true });

  if (error)
    throw new Error("Failed to list application events", { cause: error });
  return data;
}

export async function createApplicationEvent(
  applicationId: string,
  event: EventFormData,
) {
  await requireUser();
  const supabase = await createClient();

  const { error } = await supabase
    .from("application_events")
    .insert({ ...event, application_id: applicationId });

  if (error) throw new Error("Failed to create event", { cause: error });
}

export async function deleteApplicationEvent(
  applicationId: string,
  eventId: string,
) {
  await requireUser();
  const supabase = await createClient();

  const { error } = await supabase
    .from("application_events")
    .delete()
    .eq("id", eventId)
    .eq("application_id", applicationId);

  if (error) throw new Error("Failed to delete event", { cause: error });
}
