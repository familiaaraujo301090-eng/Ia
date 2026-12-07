import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { currentAdmin } from "@/lib/auth";
import { deleteFiles, readJSON, writeJSON } from "@/lib/store";
import { mergeConfig } from "@/lib/config";
import type { Haircut, Promotion } from "@/lib/types";

export const dynamic = "force-dynamic";

/** Dados atuais para o painel. */
export async function GET() {
  if (!(await currentAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  const [config, haircuts, promotions] = await Promise.all([
    readJSON<unknown>("config"),
    readJSON<Haircut[]>("haircuts"),
    readJSON<Promotion[]>("promotions"),
  ]);
  return NextResponse.json({
    ok: true,
    config: mergeConfig(config),
    haircuts: Array.isArray(haircuts) ? haircuts : [],
    promotions: Array.isArray(promotions) ? promotions : [],
  });
}

/** Salva config, cortes ou promoções e atualiza o site. */
export async function PUT(req: Request) {
  if (!(await currentAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  const kind = new URL(req.url).searchParams.get("kind");
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ ok: false, error: "Dados inválidos." }, { status: 400 });

  try {
    if (kind === "config") {
      await writeJSON("config", mergeConfig(body.data));
    } else if (kind === "haircuts" || kind === "promotions") {
      if (!Array.isArray(body.data)) return NextResponse.json({ ok: false, error: "Dados inválidos." }, { status: 400 });
      await writeJSON(kind, body.data);
    } else {
      return NextResponse.json({ ok: false, error: "Tipo inválido." }, { status: 400 });
    }
    if (Array.isArray(body.removedFiles)) await deleteFiles(body.removedFiles.filter((u: unknown) => typeof u === "string"));
  } catch (e) {
    return NextResponse.json({ ok: false, error: "Não foi possível salvar: " + (e as Error).message }, { status: 500 });
  }

  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
