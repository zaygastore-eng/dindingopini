import { NextResponse } from "next/server";
import fs from "node:fs/promises";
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
const SUPABASE_TABLE = "opinion_store";

function getSupabaseConfig(): { url: string; key: string } | null {
  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    process.env.SUPABASE_URL?.trim();
  const key =
    process.env.SUPABASE_SECRET_KEY?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.SUPABASE_SERVICE_KEY?.trim();
  if (url && key) return { url: url.replace(/\/+$/, ""), key };
  return null;
}

async function supabaseRequest<T>(pathName: string, init?: RequestInit): Promise<T> {
  const config = getSupabaseConfig();
  if (!config) {
    throw new Error("Supabase server credentials are not configured.");
  }
  const response = await fetch(`${config.url}/rest/v1/${pathName}`, {
    ...init,
    headers: {
      apikey: config.key,
      "Content-Type": "application/json",
      ...init?.headers,
    },
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`Supabase request failed: ${response.status}`);
  }
  const body = await response.text();
  if (!body) return undefined as T;
  return JSON.parse(body) as T;
}

function toPublicEntry(entry: StoredOpinionEntry): PublicOpinionEntry {
  const { ownerToken: _secret, ...publicFields } = entry;
  void _secret;
  return publicFields;
}

async function readOpinionsFromFile(filePath: string): Promise<StoredOpinionEntry[]> {
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) throw new Error("Data opini lokal tidak valid.");
    return parsed;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

async function readOpinions(): Promise<StoredOpinionEntry[]> {
  if (getSupabaseConfig()) {
    const rows = await supabaseRequest<Array<{ opinions: StoredOpinionEntry[] }>>(
      `${SUPABASE_TABLE}?id=eq.true&select=opinions&limit=1`
    );
    return rows[0]?.opinions ?? [];
  }

  if (process.env.VERCEL === "1") {
    throw new Error("Persistent Supabase storage is not configured.");
  }
  return readOpinionsFromFile(LOCAL_DATA_FILE);
}

async function writeOpinions(entries: StoredOpinionEntry[]): Promise<void> {
  if (getSupabaseConfig()) {
    await supabaseRequest(`${SUPABASE_TABLE}?on_conflict=id`, {
      method: "POST",
      headers: {
        Prefer: "resolution=merge-duplicates,return=minimal",
      },
      body: JSON.stringify({ id: true, opinions: entries }),
    });
    return;
  }

  if (process.env.VERCEL === "1") {
    throw new Error("Persistent Supabase storage is not configured.");
  }

  // Local development and a persistent VPS can use the project data folder.
  const serialized = JSON.stringify(entries, null, 2);
  await fs.mkdir(LOCAL_DATA_DIR, { recursive: true });
  await fs.writeFile(LOCAL_DATA_FILE, serialized, "utf-8");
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
  try {
    const entries = await readOpinions();
    return NextResponse.json({ opinions: entries.map(toPublicEntry) });
  } catch {
    return NextResponse.json(
      { error: "Penyimpanan opini belum tersedia. Admin perlu mengatur kredensial Supabase." },
      { status: 503 }
    );
  }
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
