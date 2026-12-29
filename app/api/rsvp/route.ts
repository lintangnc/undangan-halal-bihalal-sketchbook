import Redis from "ioredis";
import { connection } from "next/server";

export interface RsvpEntry {
  id: string;
  name: string;
  attendance: string;
  message: string;
  createdAt: string;
}

const REDIS_KEY = "halal_bihalal:rsvp:entries";
const MAX_ENTRIES = 200;
const ALLOWED_ATTENDANCE = new Set([
  "Hadir",
  "Tidak Hadir",
]);

type StorageBackend =
  | { type: "rest"; url: string; token: string }
  | { type: "tcp"; redisUrl: string }
  | { type: "local" };

function detectStorageBackend(): StorageBackend {
  // 1. Cek REST API (Upstash Redis / Vercel KV)
  const directRestPairs: Array<[string | undefined, string | undefined]> = [
    [process.env.UPSTASH_REDIS_REST_URL, process.env.UPSTASH_REDIS_REST_TOKEN],
    [process.env.KV_REST_API_URL, process.env.KV_REST_API_TOKEN],
  ];

  for (const [url, token] of directRestPairs) {
    if (url?.trim() && token?.trim()) {
      return {
        type: "rest",
        url: url.trim().replace(/\/+$/, ""),
        token: token.trim(),
      };
    }
  }

  // Cek custom prefix untuk REST API
  for (const [key, value] of Object.entries(process.env)) {
    if (!value?.trim() || !/^https?:\/\//i.test(value.trim())) continue;
    const suffixes: Array<[string, string]> = [
      ["_KV_REST_API_URL", "_KV_REST_API_TOKEN"],
      ["_REDIS_REST_URL", "_REDIS_REST_TOKEN"],
      ["_REST_API_URL", "_REST_API_TOKEN"],
    ];
    for (const [urlSuffix, tokenSuffix] of suffixes) {
      if (key.endsWith(urlSuffix)) {
        const tokenKey = key.slice(0, -urlSuffix.length) + tokenSuffix;
        const token = process.env[tokenKey];
        if (token?.trim()) {
          return {
            type: "rest",
            url: value.trim().replace(/\/+$/, ""),
            token: token.trim(),
          };
        }
      }
    }
  }

  // 2. Cek TCP Redis URL (Vercel Marketplace "Redis" / Redis Cloud / Upstash TCP)
  const directTcpUrls = [
    process.env.REDIS_URL,
    process.env.KV_URL,
    process.env.UPSTASH_REDIS_URL,
  ];
  for (const raw of directTcpUrls) {
    if (raw?.trim() && /^rediss?:\/\//i.test(raw.trim())) {
      return { type: "tcp", redisUrl: raw.trim() };
    }
  }

  for (const [key, value] of Object.entries(process.env)) {
    if (!value?.trim()) continue;
    if (
      (key.endsWith("_REDIS_URL") || key.endsWith("_KV_URL")) &&
      /^rediss?:\/\//i.test(value.trim())
    ) {
      return { type: "tcp", redisUrl: value.trim() };
    }
  }

  return { type: "local" };
}

function parseRawEntries(rawList: unknown): RsvpEntry[] {
  const entries: RsvpEntry[] = [];
  if (!Array.isArray(rawList)) return entries;

  for (const item of rawList) {
    if (typeof item !== "string") continue;
    try {
      const parsed = JSON.parse(item) as Partial<RsvpEntry>;
      if (
        parsed &&
        typeof parsed.name === "string" &&
        typeof parsed.message === "string"
      ) {
        entries.push({
          id: typeof parsed.id === "string" ? parsed.id : crypto.randomUUID(),
          name: parsed.name,
          attendance:
            typeof parsed.attendance === "string"
              ? parsed.attendance
              : "InsyaAllah Hadir",
          message: parsed.message,
          createdAt:
            typeof parsed.createdAt === "string"
              ? parsed.createdAt
              : new Date().toISOString(),
        });
      }
    } catch {
      // Abaikan entri rusak
    }
  }
  return entries;
}

/* ======================================================
   REST ADAPTER (UPSTASH HTTP REST)
====================================================== */
async function restGetEntries(url: string, token: string): Promise<RsvpEntry[]> {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(["LRANGE", REDIS_KEY, 0, MAX_ENTRIES - 1]),
    cache: "no-store",
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(`Upstash REST HTTP ${response.status}: ${errText}`);
  }

  const data = (await response.json()) as { result?: unknown; error?: string };
  if (data.error) {
    throw new Error(`Upstash REST error: ${data.error}`);
  }
  return parseRawEntries(data.result);
}

async function restPushEntry(
  url: string,
  token: string,
  entry: RsvpEntry
): Promise<void> {
  const response = await fetch(`${url}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify([
      ["LPUSH", REDIS_KEY, JSON.stringify(entry)],
      ["LTRIM", REDIS_KEY, 0, MAX_ENTRIES - 1],
    ]),
    cache: "no-store",
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(`Upstash pipeline HTTP ${response.status}: ${errText}`);
  }

  const results = (await response.json()) as Array<{ error?: string }>;
  if (Array.isArray(results)) {
    const failed = results.find((r) => r && r.error);
    if (failed?.error) {
      throw new Error(`Upstash pipeline error: ${failed.error}`);
    }
  }
}

/* ======================================================
   TCP ADAPTER (REDIS_URL via ioredis)
====================================================== */
async function withTcpRedis<T>(
  redisUrl: string,
  fn: (client: Redis) => Promise<T>
): Promise<T> {
  const isTls = /^rediss:\/\//i.test(redisUrl);
  const client = new Redis(redisUrl, {
    maxRetriesPerRequest: 2,
    connectTimeout: 6000,
    enableReadyCheck: false,
    lazyConnect: true,
    ...(isTls ? { tls: { rejectUnauthorized: false } } : {}),
  });

  try {
    await client.connect();
    return await fn(client);
  } finally {
    client.disconnect();
  }
}

async function tcpGetEntries(redisUrl: string): Promise<RsvpEntry[]> {
  return withTcpRedis(redisUrl, async (client) => {
    const rawList = await client.lrange(REDIS_KEY, 0, MAX_ENTRIES - 1);
    return parseRawEntries(rawList);
  });
}

async function tcpPushEntry(redisUrl: string, entry: RsvpEntry): Promise<void> {
  await withTcpRedis(redisUrl, async (client) => {
    await client
      .multi()
      .lpush(REDIS_KEY, JSON.stringify(entry))
      .ltrim(REDIS_KEY, 0, MAX_ENTRIES - 1)
      .exec();
  });
}

/* ======================================================
   ROUTE HANDLERS
====================================================== */
export async function GET() {
  await connection();

  const backend = detectStorageBackend();
  if (backend.type === "local") {
    return Response.json(
      {
        mode: "local",
        configured: false,
        entries: [] as RsvpEntry[],
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const entries =
      backend.type === "rest"
        ? await restGetEntries(backend.url, backend.token)
        : await tcpGetEntries(backend.redisUrl);

    return Response.json(
      {
        mode: "redis",
        driver: backend.type,
        configured: true,
        entries,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("[/api/rsvp GET]", error);
    return Response.json(
      {
        mode: "error",
        driver: backend.type,
        configured: true,
        error: "Gagal memuat daftar konfirmasi dari Redis.",
        entries: [] as RsvpEntry[],
      },
      { status: 502, headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json(
      { ok: false, error: "Format data tidak valid." },
      { status: 400 }
    );
  }

  const name = String(body.name ?? "")
    .trim()
    .slice(0, 80);
  const rawAttendance = String(body.attendance ?? "").trim();
  const attendance = ALLOWED_ATTENDANCE.has(rawAttendance)
    ? rawAttendance
    : "Hadir";
  const rawMessage = String(body.message ?? "")
    .trim()
    .slice(0, 400);
  const message =
    rawMessage || (attendance === "Tidak Hadir" ? "Berhalangan hadir" : "");

  if (!name || !message) {
    return Response.json(
      { ok: false, error: "Nama dan jumlah kehadiran keluarga wajib diisi." },
      { status: 400 }
    );
  }

  const entry: RsvpEntry = {
    id: crypto.randomUUID(),
    name,
    attendance,
    message,
    createdAt: new Date().toISOString(),
  };

  const backend = detectStorageBackend();
  if (backend.type === "local") {
    return Response.json(
      {
        ok: true,
        mode: "local",
        entry,
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    if (backend.type === "rest") {
      await restPushEntry(backend.url, backend.token, entry);
    } else {
      await tcpPushEntry(backend.redisUrl, entry);
    }

    return Response.json(
      {
        ok: true,
        mode: "redis",
        driver: backend.type,
        entry,
      },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("[/api/rsvp POST]", error);
    return Response.json(
      { ok: false, error: "Gagal menyimpan konfirmasi ke Redis." },
      { status: 502 }
    );
  }
}
