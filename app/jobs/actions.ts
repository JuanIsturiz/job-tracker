"use server";
import {
  type ApplicationField,
  applicationFormSchema,
  type ApplicationFormValues,
  dropUnusedSourceDetail,
} from "@/lib/applications/application-form-schema";
import {
  createApplication,
  deleteApplication,
  updateApplication,
} from "@/lib/data/applications";
import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import * as z from "zod";

export type ApplicationFormState = {
  fieldErrors: Partial<Record<ApplicationField, string[]>>;
  values: ApplicationFormValues;
} | null;

function getFormValues(formData: FormData) {
  const values: ApplicationFormValues = {};
  for (const key of applicationFormSchema.keyof().options) {
    const value = formData.get(key);
    if (typeof value === "string") values[key] = value;
  }
  return values;
}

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
      values: getFormValues(formData),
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
      values: getFormValues(formData),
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
