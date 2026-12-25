// Only known fields with text: echoing the whole FormData back would include files and unknown keys
export function getFormValues<Field extends string>(
  formData: FormData,
  fields: readonly Field[],
) {
  const values: Partial<Record<Field, string>> = {};
  for (const field of fields) {
    const value = formData.get(field);
    if (typeof value === "string") values[field] = value;
  }
  return values;
}
