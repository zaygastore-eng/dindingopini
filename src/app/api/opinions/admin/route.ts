import { NextResponse } from "next/server";
import { isValidAdminPin } from "@/lib/opinionAuth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const pin = typeof body?.pin === "string" ? body.pin : "";

    if (!isValidAdminPin(pin)) {
      return NextResponse.json(
        { ok: false, error: "PIN Admin salah." },
        { status: 401 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Permintaan tidak valid." },
      { status: 400 }
    );
  }
}
