export function n(value: number | string | null | undefined) {
  return Number(value ?? 0).toLocaleString("en-US");
}

export function clip(text: string, max: number) {
  const t = text ?? "";
  if (t.length <= max) return t;
  return t.slice(0, max) + "...";
}

export function pageLink(slug: string) {
  return `http://www.epicnetwork.com/${slug}`;
}
