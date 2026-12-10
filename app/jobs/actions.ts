"use server";
import {
  type ApplicationField,
  applicationFormSchema,
} from "@/lib/applications/application-form-schema";
import { createApplication } from "@/lib/data/applications";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import * as z from "zod";

export type ApplicationFormState = {
  fieldErrors: Partial<Record<ApplicationField, string[]>>;
  values: Partial<Record<ApplicationField, string>>;
} | null;

function getFormValues(formData: FormData) {
  const values: Partial<Record<ApplicationField, string>> = {};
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

  await createApplication(data);

  revalidatePath("/jobs");

  redirect("/jobs");
}
