import { NextResponse } from "next/server";
import { checkPassword, currentAdmin, setPassword, userExists } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const me = await currentAdmin();
  if (!me) return NextResponse.json({ ok: false, error: "Faça login de novo." }, { status: 401 });
  const body = await req.json().catch(() => ({}));

  try {
    if (body.action === "password") {
      if (typeof body.current !== "string" || !(await checkPassword(me, body.current))) {
        return NextResponse.json({ ok: false, error: "Senha atual incorreta." }, { status: 400 });
      }
      if (typeof body.next !== "string" || body.next.length < 8) {
        return NextResponse.json({ ok: false, error: "A nova senha precisa ter pelo menos 8 caracteres." }, { status: 400 });
      }
      await setPassword(me, body.next);
      return NextResponse.json({ ok: true });
    }

    if (body.action === "add") {
      const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return NextResponse.json({ ok: false, error: "Email inválido." }, { status: 400 });
      if (typeof body.password !== "string" || body.password.length < 8) {
        return NextResponse.json({ ok: false, error: "A senha precisa ter pelo menos 8 caracteres." }, { status: 400 });
      }
      if (await userExists(email)) return NextResponse.json({ ok: false, error: "Esse email já tem acesso." }, { status: 400 });
      await setPassword(email, body.password);
      return NextResponse.json({ ok: true });
    }
  } catch (e) {
    return NextResponse.json({ ok: false, error: "Erro ao salvar: " + (e as Error).message }, { status: 500 });
  }

  return NextResponse.json({ ok: false, error: "Ação inválida." }, { status: 400 });
}
