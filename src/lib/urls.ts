const HTTP = /^https?:$/i;
const ASSET =
  /^\/(sample\/[A-Za-z0-9._-]+|api\/file\/[a-f0-9]{32}\.(wav|mp3|ogg|jpg|jpeg|png|gif|webp))$/i;

export function httpUrl(raw: string): string {
  const value = raw.trim();
  if (!value) return "";
  try {
    const url = new URL(value);
    if (!HTTP.test(url.protocol)) return "";
    if (url.username || url.password) return "";
    return url.toString();
  } catch {
    return "";
  }
}

export function safeHref(raw: string): string {
  const value = raw.trim();
  if (!value) return "";
  if (value.startsWith("/") && !value.startsWith("//") && !value.includes("\\") && !value.includes(":")) {
    return value;
  }
  return httpUrl(value);
}

export function safeHttpHref(raw?: string): string | undefined {
  if (!raw) return undefined;
  return httpUrl(raw) || undefined;
}

export function safeAssetHref(raw?: string): string | undefined {
  if (!raw) return undefined;
  const value = raw.trim();
  if (ASSET.test(value) && !value.includes("..")) return value;
  return undefined;
}
