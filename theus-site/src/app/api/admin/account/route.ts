import { NextResponse } from "next/server";
import { checkPassword, currentAdmin, setPassword } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const me = await currentAdmin();
  if (!me) return NextResponse.json({ ok: false, error: "Faça login de novo." }, { status: 401 });
  const body = await req.json().catch(() => ({}));

  try {
    if (body.action === "password") {
      if (typeof body.current !== "string" || !(await checkPassword(me, body.current.trim()))) {
        return NextResponse.json({ ok: false, error: "Senha atual incorreta." }, { status: 400 });
      }
      if (typeof body.next !== "string" || body.next.length < 8) {
        return NextResponse.json({ ok: false, error: "A nova senha precisa ter pelo menos 8 caracteres." }, { status: 400 });
      }
      await setPassword(me, body.next.trim());
      return NextResponse.json({ ok: true });
    }

  } catch (e) {
    return NextResponse.json({ ok: false, error: "Erro ao salvar: " + (e as Error).message }, { status: 500 });
  }

  return NextResponse.json({ ok: false, error: "Ação inválida." }, { status: 400 });
}
