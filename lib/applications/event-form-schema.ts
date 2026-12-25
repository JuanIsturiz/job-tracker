import { eventTypes } from "@/lib/applications/options";
import * as z from "zod";

export function getEventFormSchema(today: string) {
  return z.object({
    type: z.enum(eventTypes, "Pick an event"),
    occurred_at: z.iso
      .date("Enter a valid date")
      .refine((date) => date <= today, "Date can't be in the future"),
    notes: z
      .string()
      .trim()
      .max(2000, "Use 2000 characters or fewer")
      .transform((value) => value || null),
  });
}

export type EventFormData = z.infer<ReturnType<typeof getEventFormSchema>>;
export type EventField = keyof EventFormData;
export type EventFormValues = Partial<Record<EventField, string>>;
