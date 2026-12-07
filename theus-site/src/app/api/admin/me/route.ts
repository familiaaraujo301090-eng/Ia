import { NextResponse } from "next/server";
import { currentAdmin } from "@/lib/auth";
import { storageMode } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const email = await currentAdmin();
  if (!email) return NextResponse.json({ ok: false }, { status: 401 });
  return NextResponse.json({ ok: true, email, storage: storageMode() });
}
