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
