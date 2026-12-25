const collator = new Intl.Collator("en-US");

export function getUniqueSorted(list: string[]) {
  const uniques = new Set(list);
  return Array.from(uniques).sort(collator.compare);
}
