import type { SearchParamValue } from "@/lib/applications/sort";

export const MAX_SEARCH_LENGTH = 100;

export function parseSearch(value: SearchParamValue): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, MAX_SEARCH_LENGTH);
}

export function getKeywords(text: string): string[] {
  return text.split(/\s+/).filter(Boolean);
}
