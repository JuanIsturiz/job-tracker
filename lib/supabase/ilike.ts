// For use inside .or(), where PostgREST parses the string itself.
export function getContainsPattern(text: string): string {
  const escapedForLike = text.replace(/[\\%_]/g, "\\$&");
  const pattern = `%${escapedForLike}%`;
  const escapedForQuotes = pattern.replace(/[\\"]/g, "\\$&");
  return `"${escapedForQuotes}"`;
}
