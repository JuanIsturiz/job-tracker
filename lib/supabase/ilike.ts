// For .ilike(), not .or(): inside .or() the value would also need PostgREST quoting.
export function getContainsPattern(text: string): string {
  const escapedForLike = text.replace(/[\\%_]/g, "\\$&");
  return `%${escapedForLike}%`;
}
