"use server";
import { DEFAULT_TIME_ZONE } from "@/config/app";
import {
  type ApplicationField,
  applicationFormSchema,
  type ApplicationFormValues,
  dropUnusedSourceDetail,
} from "@/lib/applications/application-form-schema";
import {
  type EventField,
  type EventFormValues,
  getEventFormSchema,
} from "@/lib/applications/event-form-schema";
import {
  type RequirementField,
  type RequirementFormValues,
  requirementFormSchema,
} from "@/lib/applications/requirement-form-schema";
import {
  createApplicationEvent,
  deleteApplicationEvent,
} from "@/lib/data/application-events";
import {
  createApplicationRequirement,
  deleteApplicationRequirement,
  updateApplicationRequirement,
} from "@/lib/data/application-requirements";
import {
  createApplication,
  deleteApplication,
  updateApplication,
} from "@/lib/data/applications";
import { getTodayInTimeZone } from "@/lib/dates";
import { getFormValues } from "@/lib/form-values";
import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import * as z from "zod";

export type ApplicationFormState = {
  fieldErrors: Partial<Record<ApplicationField, string[]>>;
  values: ApplicationFormValues;
} | null;

export async function addApplication(
  _prevState: ApplicationFormState,
  formData: FormData,
): Promise<ApplicationFormState> {
  const { data, error } = applicationFormSchema.safeParse(
    Object.fromEntries(formData),
  );

  if (error)
    return {
      fieldErrors: z.flattenError(error).fieldErrors,
      values: getFormValues(formData, applicationFormSchema.keyof().options),
    };

  await createApplication(dropUnusedSourceDetail(data));

  revalidatePath("/jobs");

  redirect("/jobs");
}

export async function editApplication(
  id: string,
  _prevState: ApplicationFormState,
  formData: FormData,
): Promise<ApplicationFormState> {
  const { data, error } = applicationFormSchema.safeParse(
    Object.fromEntries(formData),
  );

  if (error)
    return {
      fieldErrors: z.flattenError(error).fieldErrors,
      values: getFormValues(formData, applicationFormSchema.keyof().options),
    };

  const isUpdated = await updateApplication(id, dropUnusedSourceDetail(data));
  if (!isUpdated) notFound();

  revalidatePath("/jobs");
  redirect("/jobs");
}

export async function removeApplication(id: string) {
  await deleteApplication(id);
  revalidatePath("/jobs");
}

export type EventFormState = {
  fieldErrors: Partial<Record<EventField, string[]>>;
  values: EventFormValues;
} | null;

export async function addEvent(
  applicationId: string,
  _prevState: EventFormState,
  formData: FormData,
): Promise<EventFormState> {
  const eventFormSchema = getEventFormSchema(
    getTodayInTimeZone(DEFAULT_TIME_ZONE),
  );
  const { data, error } = eventFormSchema.safeParse(
    Object.fromEntries(formData),
  );

  if (error)
    return {
      fieldErrors: z.flattenError(error).fieldErrors,
      values: getFormValues(formData, eventFormSchema.keyof().options),
    };

  await createApplicationEvent(applicationId, data);

  revalidatePath(`/jobs/${applicationId}`);
  revalidatePath("/jobs");
  return null;
}

export async function removeEvent(applicationId: string, eventId: string) {
  await deleteApplicationEvent(applicationId, eventId);
  revalidatePath(`/jobs/${applicationId}`);
  revalidatePath("/jobs");
}

export type RequirementFormState = {
  fieldErrors: Partial<Record<RequirementField, string[]>>;
  values: RequirementFormValues;
} | null;

export async function addRequirement(
  applicationId: string,
  _prevState: RequirementFormState,
  formData: FormData,
): Promise<RequirementFormState> {
  const { data, error } = requirementFormSchema.safeParse(
    Object.fromEntries(formData),
  );

  if (error)
    return {
      fieldErrors: z.flattenError(error).fieldErrors,
      values: getFormValues(formData, requirementFormSchema.keyof().options),
    };

  await createApplicationRequirement(applicationId, data);

  revalidatePath(`/jobs/${applicationId}`);
  return null;
}

export async function editRequirement(
  applicationId: string,
  requirementId: string,
  formData: FormData,
) {
  const match = requirementFormSchema.shape.match.parse(formData.get("match"));
  await updateApplicationRequirement(applicationId, requirementId, match);
  revalidatePath(`/jobs/${applicationId}`);
}

export async function removeRequirement(
  applicationId: string,
  requirementId: string,
) {
  await deleteApplicationRequirement(applicationId, requirementId);
  revalidatePath(`/jobs/${applicationId}`);
}
