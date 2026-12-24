import { randomBytes } from "node:crypto";
import { crc32, deflateSync } from "node:zlib";
import { sql } from "./db";

const FONT: Record<string, string[]> = {
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
  "3": ["01110", "10001", "00001", "00110", "00001", "10001", "01110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["01110", "10000", "11110", "10001", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00001", "01110"],
};

function pngChunk(type: string, data: Buffer) {
  const header = Buffer.alloc(4);
  header.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body) >>> 0);
  return Buffer.concat([header, body, crc]);
}

function grayPng(width: number, height: number, pixels: Uint8Array) {
  const raw = Buffer.alloc((width + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[(width + 1) * y] = 0;
    raw.set(pixels.subarray(y * width, (y + 1) * width), (width + 1) * y + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 0;
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    sig,
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", deflateSync(raw)),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

export function captchaPng(code: string) {
  const scale = 4;
  const pad = 8;
  const gap = 4;
  const dw = 5 * scale;
  const dh = 7 * scale;
  const width = pad * 2 + code.length * dw + (code.length - 1) * gap;
  const height = pad * 2 + dh;
  const pixels = new Uint8Array(width * height);
  pixels.fill(235);
  for (let i = 0; i < code.length; i++) {
    const glyph = FONT[code[i]] || FONT["0"];
    const ox = pad + i * (dw + gap);
    const oy = pad;
    for (let y = 0; y < 7; y++) {
      for (let x = 0; x < 5; x++) {
        if (glyph[y][x] !== "1") continue;
        for (let sy = 0; sy < scale; sy++) {
          for (let sx = 0; sx < scale; sx++) {
            pixels[(oy + y * scale + sy) * width + (ox + x * scale + sx)] = 28;
          }
        }
      }
    }
  }
  for (let n = 0; n < 40; n++) {
    const x = randomBytes(1)[0] % width;
    const y = randomBytes(1)[0] % height;
    pixels[y * width + x] = pixels[y * width + x] > 100 ? 60 : 200;
  }
  return grayPng(width, height, pixels);
}

export async function issueCaptcha() {
  const id = randomBytes(16).toString("hex");
  const code = String(1000 + (randomBytes(2).readUInt16BE(0) % 9000));
  await sql("delete from captchas where expires_at < now()");
  await sql("insert into captchas (id, code, expires_at) values ($1,$2, now() + interval '10 minutes')", [
    id,
    code,
  ]);
  return { id, png: captchaPng(code) };
}

export async function takeCaptcha(id: string | undefined, guess: string) {
  if (!id || !/^[a-f0-9]{32}$/.test(id)) return false;
  const rows = await sql<{ code: string }>(
    "delete from captchas where id = $1 and expires_at > now() returning code",
    [id],
  );
  const code = rows[0]?.code;
  if (!code || guess.length !== code.length) return false;
  const a = Buffer.from(code);
  const b = Buffer.from(guess);
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}
