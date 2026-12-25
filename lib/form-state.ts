export type FormState<Field extends string> = {
  fieldErrors: Partial<Record<Field, string[]>>;
  values: Partial<Record<Field, string>>;
} | null;
