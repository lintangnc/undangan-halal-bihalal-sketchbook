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
  "InsyaAllah Hadir",
  "Masih Diusahakan",
  "Berhalangan Hadir",
]);

function getUpstashConfig(): { url: string; token: string } | null {
  const directPairs: Array<[string | undefined, string | undefined]> = [
    [process.env.UPSTASH_REDIS_REST_URL, process.env.UPSTASH_REDIS_REST_TOKEN],
    [process.env.KV_REST_API_URL, process.env.KV_REST_API_TOKEN],
  ];

  for (const [url, token] of directPairs) {
    if (url?.trim() && token?.trim()) {
      return { url: url.trim().replace(/\/+$/, ""), token: token.trim() };
    }
  }

  // Fallback otomatis untuk Custom Prefix dari Vercel Marketplace
  // (mis. STORAGE_KV_REST_API_URL + STORAGE_KV_REST_API_TOKEN atau *_REDIS_REST_URL + *_REDIS_REST_TOKEN)
  for (const [key, value] of Object.entries(process.env)) {
    if (!value?.trim()) continue;
    if (key.endsWith("_KV_REST_API_URL")) {
      const tokenKey = key.replace(/_KV_REST_API_URL$/, "_KV_REST_API_TOKEN");
      const token = process.env[tokenKey];
      if (token?.trim()) {
        return { url: value.trim().replace(/\/+$/, ""), token: token.trim() };
      }
    }
    if (key.endsWith("_REDIS_REST_URL")) {
      const tokenKey = key.replace(/_REDIS_REST_URL$/, "_REDIS_REST_TOKEN");
      const token = process.env[tokenKey];
      if (token?.trim()) {
        return { url: value.trim().replace(/\/+$/, ""), token: token.trim() };
      }
    }
  }

  return null;
}

async function runUpstashCommand<T = unknown>(
  config: { url: string; token: string },
  command: (string | number)[]
): Promise<T> {
  const response = await fetch(config.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
    cache: "no-store",
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(`Upstash HTTP ${response.status}: ${errText}`);
  }

  const data = (await response.json()) as { result: T; error?: string };
  if (data.error) {
    throw new Error(`Upstash error: ${data.error}`);
  }
  return data.result;
}

async function runUpstashPipeline(
  config: { url: string; token: string },
  commands: (string | number)[][]
): Promise<void> {
  const response = await fetch(`${config.url}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(commands),
    cache: "no-store",
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(`Upstash pipeline HTTP ${response.status}: ${errText}`);
  }
}

export async function GET() {
  await connection();

  const config = getUpstashConfig();
  if (!config) {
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
    const rawList = await runUpstashCommand<string[]>(config, [
      "LRANGE",
      REDIS_KEY,
      0,
      MAX_ENTRIES - 1,
    ]);

    const entries: RsvpEntry[] = [];
    if (Array.isArray(rawList)) {
      for (const item of rawList) {
        try {
          const parsed = JSON.parse(item) as Partial<RsvpEntry>;
          if (parsed && typeof parsed.name === "string" && typeof parsed.message === "string") {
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
          // Abaikan item yang tidak valid
        }
      }
    }

    return Response.json(
      {
        mode: "upstash",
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
        configured: true,
        error: "Gagal memuat daftar konfirmasi.",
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
    : "InsyaAllah Hadir";
  const message = String(body.message ?? "")
    .trim()
    .slice(0, 400);

  if (!name || !message) {
    return Response.json(
      { ok: false, error: "Nama dan ucapan wajib diisi." },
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

  const config = getUpstashConfig();
  if (!config) {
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
    await runUpstashPipeline(config, [
      ["LPUSH", REDIS_KEY, JSON.stringify(entry)],
      ["LTRIM", REDIS_KEY, 0, MAX_ENTRIES - 1],
    ]);

    return Response.json(
      {
        ok: true,
        mode: "upstash",
        entry,
      },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("[/api/rsvp POST]", error);
    return Response.json(
      { ok: false, error: "Gagal menyimpan konfirmasi ke database." },
      { status: 502 }
    );
  }
}
