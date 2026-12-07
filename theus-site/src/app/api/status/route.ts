import { NextResponse } from "next/server";
import { authReady } from "@/lib/auth";
import { storageMode } from "@/lib/store";

export const dynamic = "force-dynamic";

/** Diz só se o painel está ativado (sem nenhum dado sensível). */
export async function GET() {
  return NextResponse.json({ painelAtivo: authReady(), armazenamento: storageMode() === "blob" ? "vercel-blob" : "nenhum" });
}
