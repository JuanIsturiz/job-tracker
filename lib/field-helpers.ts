// Connects a form field to its error message, for screen readers
export function getFieldHelpers<Field extends string>(
  fieldErrors: Partial<Record<Field, string[]>> | undefined,
) {
  const errorFor = (field: Field) => fieldErrors?.[field]?.[0];
  const errorId = (field: Field) => `${field}-error`;
  const fieldProps = (field: Field) => {
    const hasError = Boolean(errorFor(field));
    return {
      id: field,
      name: field,
      "aria-invalid": hasError,
      "aria-describedby": hasError ? errorId(field) : undefined,
    };
  };
  return { errorFor, errorId, fieldProps };
}
