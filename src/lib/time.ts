export function relativeTime(input: string | Date) {
  const date = typeof input === "string" ? new Date(input) : input;
  const now = Date.now();
  const diff = Math.max(0, Math.floor((now - date.getTime()) / 1000));
  if (diff < 45) return `${diff} seconds ago`;
  if (diff < 90) return "About a minute ago";
  if (diff < 3600) return `${Math.floor(diff / 60)} minutes ago`;
  if (diff < 5400) return "About an hour ago";
  if (diff < 7200) return "1 hour ago";
  if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`;
  if (diff < 172800) return "1 day ago";
  if (diff < 604800) return `${Math.floor(diff / 86400)} days ago`;
  if (diff < 1209600) return "1 week ago";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

export function notifyTime(input: string | Date) {
  const date = typeof input === "string" ? new Date(input) : input;
  const diff = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diff < 60) return `${diff} secs ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)} mins ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`;
  if (diff < 172800) return "Yesterday";
  if (diff < 604800) return date.toLocaleDateString("en-GB", { weekday: "long" });
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}
