import { randomBytes } from "node:crypto";
import { sql } from "./db";

export const MAX_AUDIO_BYTES = 10 * 1024 * 1024;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_MEDIA_FILES = 400;
export const MAX_TRACKS_PER_USER = 40;
export const MAX_MEMES_PER_USER = 40;

const NAME = /^[a-f0-9]{32}\.(wav|mp3|ogg|jpg|png|gif|webp)$/;

type Kind = "audio" | "image";

type Sniffed = { mime: string; ext: string; kind: Kind };

export function sniffMedia(buf: Uint8Array): Sniffed | null {
  if (buf.length < 12) return null;
  const b = buf;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) {
    return { mime: "image/jpeg", ext: ".jpg", kind: "image" };
  }
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) {
    return { mime: "image/png", ext: ".png", kind: "image" };
  }
  if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x38) {
    return { mime: "image/gif", ext: ".gif", kind: "image" };
  }
  if (
    b[0] === 0x52 &&
    b[1] === 0x49 &&
    b[2] === 0x46 &&
    b[3] === 0x46 &&
    b[8] === 0x57 &&
    b[9] === 0x45 &&
    b[10] === 0x42 &&
    b[11] === 0x50
  ) {
    return { mime: "image/webp", ext: ".webp", kind: "image" };
  }
  if (
    b[0] === 0x52 &&
    b[1] === 0x49 &&
    b[2] === 0x46 &&
    b[3] === 0x46 &&
    b[8] === 0x57 &&
    b[9] === 0x41 &&
    b[10] === 0x56 &&
    b[11] === 0x45
  ) {
    return { mime: "audio/wav", ext: ".wav", kind: "audio" };
  }
  if (b[0] === 0x4f && b[1] === 0x67 && b[2] === 0x67 && b[3] === 0x53) {
    return { mime: "audio/ogg", ext: ".ogg", kind: "audio" };
  }
  if (b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33) {
    return { mime: "audio/mpeg", ext: ".mp3", kind: "audio" };
  }
  if (b[0] === 0xff && (b[1] & 0xe0) === 0xe0) {
    return { mime: "audio/mpeg", ext: ".mp3", kind: "audio" };
  }
  return null;
}

export function isMediaName(name: string) {
  return NAME.test(name);
}

function asBytes(value: unknown): Uint8Array | null {
  if (value instanceof Uint8Array) return value;
  if (typeof Buffer !== "undefined" && Buffer.isBuffer(value)) return new Uint8Array(value);
  if (typeof value === "string") {
    if (value.startsWith("\\x")) return Buffer.from(value.slice(2), "hex");
    return Buffer.from(value, "base64");
  }
  return null;
}

export async function storeUpload(
  file: File,
  kind: Kind,
): Promise<{ ok: true; url: string; mime: string } | { ok: false; error: "type" | "size" | "limit" }> {
  const max = kind === "audio" ? MAX_AUDIO_BYTES : MAX_IMAGE_BYTES;
  if (file.size <= 0 || file.size > max) return { ok: false, error: "size" };
  const stored = await sql<{ c: string }>("select count(*)::text as c from media_files");
  if (Number(stored[0]?.c ?? 0) >= MAX_MEDIA_FILES) return { ok: false, error: "limit" };
  const buf = new Uint8Array(await file.arrayBuffer());
  const sniffed = sniffMedia(buf);
  if (!sniffed || sniffed.kind !== kind) return { ok: false, error: "type" };
  const name = `${randomBytes(16).toString("hex")}${sniffed.ext}`;
  await sql("insert into media_files (name, mime, body) values ($1,$2,$3)", [
    name,
    sniffed.mime,
    Buffer.from(buf).toString("base64"),
  ]);
  return { ok: true, url: `/api/file/${name}`, mime: sniffed.mime };
}

export async function readMedia(name: string): Promise<{ mime: string; bytes: Uint8Array } | null> {
  if (!isMediaName(name)) return null;
  const rows = await sql<{ mime: string; body: string }>("select mime, body from media_files where name = $1", [
    name,
  ]);
  const row = rows[0];
  if (!row) return null;
  const bytes = asBytes(row.body);
  if (!bytes) return null;
  const sniffed = sniffMedia(bytes);
  if (!sniffed || sniffed.mime !== row.mime) return null;
  return { mime: sniffed.mime, bytes };
}
