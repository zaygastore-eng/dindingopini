import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {
  generateOwnerToken,
  isValidAdminPin,
  safeEqual,
} from "@/lib/opinionAuth";

export interface ReplyReference {
  id: string;
  author: string;
  message: string;
}

export interface PublicOpinionEntry {
  id: string;
  author: string;
  isAnonymous: boolean;
  message: string;
  createdAt: string;
  editedAt?: string;
  replyTo?: ReplyReference | null;
}

interface StoredOpinionEntry extends PublicOpinionEntry {
  ownerToken?: string;
}

const LOCAL_DATA_DIR = path.join(process.cwd(), "data");
const LOCAL_DATA_FILE = path.join(LOCAL_DATA_DIR, "opinions.json");
const TMP_DATA_DIR = path.join(os.tmpdir(), "dinding-opini-kastrat");
const TMP_DATA_FILE = path.join(TMP_DATA_DIR, "opinions.json");
const REDIS_KEY = "dinding_opini_kastrat_entries_v1";

function getRedisConfig(): { url: string; token: string } | null {
  const url =
    process.env.KV_REST_API_URL?.trim() ||
    process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token =
    process.env.KV_REST_API_TOKEN?.trim() ||
    process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (url && token) return { url: url.replace(/\/+$/, ""), token };
  return null;
}

function toPublicEntry(entry: StoredOpinionEntry): PublicOpinionEntry {
  const { ownerToken: _secret, ...publicFields } = entry;
  void _secret;
  return publicFields;
}

async function readOpinionsFromFile(
  filePath: string
): Promise<StoredOpinionEntry[] | null> {
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return null;
  }
}

async function readOpinions(): Promise<StoredOpinionEntry[]> {
  // 1. Permanent cloud storage via Upstash / Vercel KV REST API if configured
  const redis = getRedisConfig();
  if (redis) {
    try {
      const res = await fetch(`${redis.url}/get/${REDIS_KEY}`, {
        headers: { Authorization: `Bearer ${redis.token}` },
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        if (typeof data?.result === "string") {
          const parsed = JSON.parse(data.result);
          if (Array.isArray(parsed)) return parsed;
        }
        return [];
      }
    } catch {
      // Fall through to file storage if transient error
    }
  }

  // 2. Local project data folder (localhost / VPS) or /tmp fallback (Vercel serverless)
  const tmpData = await readOpinionsFromFile(TMP_DATA_FILE);
  if (process.env.VERCEL === "1" && tmpData !== null) {
    return tmpData;
  }

  const localData = await readOpinionsFromFile(LOCAL_DATA_FILE);
  if (localData !== null) return localData;

  return tmpData ?? [];
}

async function writeOpinions(entries: StoredOpinionEntry[]): Promise<void> {
  // 1. Permanent cloud storage via Upstash / Vercel KV REST API if configured
  const redis = getRedisConfig();
  if (redis) {
    const res = await fetch(`${redis.url}/set/${REDIS_KEY}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${redis.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(JSON.stringify(entries)),
    });
    if (!res.ok) {
      throw new Error(`Redis write failed: ${res.status}`);
    }
    return;
  }

  // 2. Try local project data folder first; if read-only (e.g. Vercel), fall back to /tmp
  const serialized = JSON.stringify(entries, null, 2);
  try {
    await fs.mkdir(LOCAL_DATA_DIR, { recursive: true });
    await fs.writeFile(LOCAL_DATA_FILE, serialized, "utf-8");
  } catch {
    await fs.mkdir(TMP_DATA_DIR, { recursive: true });
    await fs.writeFile(TMP_DATA_FILE, serialized, "utf-8");
  }
}

function canModifyEntry(
  stored: StoredOpinionEntry,
  ownerToken: string | null | undefined,
  adminPin: string | null | undefined
): boolean {
  if (isValidAdminPin(adminPin)) return true;
  if (
    stored.ownerToken &&
    typeof ownerToken === "string" &&
    ownerToken.trim().length > 0
  ) {
    return safeEqual(stored.ownerToken, ownerToken.trim());
  }
  return false;
}

export async function GET() {
  const entries = await readOpinions();
  return NextResponse.json({ opinions: entries.map(toPublicEntry) });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const rawMessage =
      typeof body.message === "string" ? body.message.trim() : "";
    const isAnonymous = Boolean(body.isAnonymous);
    const rawAuthor =
      typeof body.author === "string" ? body.author.trim() : "";

    if (rawMessage.length < 5) {
      return NextResponse.json(
        { error: "Opini terlalu singkat (minimal 5 karakter)." },
        { status: 400 }
      );
    }

    if (rawMessage.length > 800) {
      return NextResponse.json(
        { error: "Opini maksimal 800 karakter." },
        { status: 400 }
      );
    }

    const author =
      isAnonymous || rawAuthor.length === 0
        ? "Anonim"
        : rawAuthor.slice(0, 50);

    let replyTo: ReplyReference | null = null;
    if (body.replyTo && typeof body.replyTo === "object") {
      const rId =
        typeof body.replyTo.id === "string" ? body.replyTo.id.trim() : "";
      const rAuthor =
        typeof body.replyTo.author === "string"
          ? body.replyTo.author.trim().slice(0, 50)
          : "Anonim";
      const rMsg =
        typeof body.replyTo.message === "string"
          ? body.replyTo.message.trim().slice(0, 140)
          : "";
      if (rId && rMsg) {
        replyTo = { id: rId, author: rAuthor || "Anonim", message: rMsg };
      }
    }

    const ownerToken = generateOwnerToken();

    const newEntry: StoredOpinionEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      author,
      isAnonymous: isAnonymous || rawAuthor.length === 0,
      message: rawMessage,
      createdAt: new Date().toISOString(),
      ownerToken,
      ...(replyTo ? { replyTo } : {}),
    };

    const existing = await readOpinions();
    const updated = [newEntry, ...existing].slice(0, 500);
    await writeOpinions(updated);

    return NextResponse.json(
      { opinion: toPublicEntry(newEntry), ownerToken },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Gagal menyimpan opini. Silakan coba lagi." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const id = typeof body.id === "string" ? body.id.trim() : "";
    const rawMessage =
      typeof body.message === "string" ? body.message.trim() : "";
    const ownerToken =
      typeof body.ownerToken === "string" ? body.ownerToken : null;
    const adminPin =
      typeof body.adminPin === "string"
        ? body.adminPin
        : request.headers.get("x-admin-pin");

    if (!id) {
      return NextResponse.json(
        { error: "ID pesan tidak ditemukan." },
        { status: 400 }
      );
    }

    if (rawMessage.length < 5) {
      return NextResponse.json(
        { error: "Pesan terlalu singkat (minimal 5 karakter)." },
        { status: 400 }
      );
    }

    if (rawMessage.length > 800) {
      return NextResponse.json(
        { error: "Pesan maksimal 800 karakter." },
        { status: 400 }
      );
    }

    const existing = await readOpinions();
    const idx = existing.findIndex((item) => item.id === id);
    if (idx === -1) {
      return NextResponse.json(
        { error: "Pesan tidak ditemukan." },
        { status: 404 }
      );
    }

    if (!canModifyEntry(existing[idx], ownerToken, adminPin)) {
      return NextResponse.json(
        { error: "Anda hanya dapat mengedit pesan milik Anda sendiri." },
        { status: 403 }
      );
    }

    const updatedEntry: StoredOpinionEntry = {
      ...existing[idx],
      message: rawMessage,
      editedAt: new Date().toISOString(),
    };
    existing[idx] = updatedEntry;
    await writeOpinions(existing);

    return NextResponse.json({ opinion: toPublicEntry(updatedEntry) });
  } catch {
    return NextResponse.json(
      { error: "Gagal memperbarui pesan." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    let id = searchParams.get("id")?.trim() || "";
    let ownerToken: string | null = request.headers.get("x-owner-token");
    let adminPin: string | null = request.headers.get("x-admin-pin");

    try {
      const body = await request.json();
      if (!id && typeof body?.id === "string") id = body.id.trim();
      if (!ownerToken && typeof body?.ownerToken === "string") {
        ownerToken = body.ownerToken;
      }
      if (!adminPin && typeof body?.adminPin === "string") {
        adminPin = body.adminPin;
      }
    } catch {
      // Body may be empty when using query + headers
    }

    if (!id) {
      return NextResponse.json(
        { error: "ID pesan tidak ditemukan." },
        { status: 400 }
      );
    }

    const existing = await readOpinions();
    const target = existing.find((item) => item.id === id);
    if (!target) {
      return NextResponse.json(
        { error: "Pesan tidak ditemukan." },
        { status: 404 }
      );
    }

    if (!canModifyEntry(target, ownerToken, adminPin)) {
      return NextResponse.json(
        {
          error:
            "Anda tidak memiliki izin menghapus pesan ini. Hanya pengirim asli atau Admin yang dapat menghapusnya.",
        },
        { status: 403 }
      );
    }

    const filtered = existing.filter((item) => item.id !== id);
    await writeOpinions(filtered);
    return NextResponse.json({ deletedId: id });
  } catch {
    return NextResponse.json(
      { error: "Gagal menghapus pesan." },
      { status: 500 }
    );
  }
}
