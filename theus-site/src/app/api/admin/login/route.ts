import { NextResponse } from "next/server";
import { authReady, checkPassword, createSession } from "@/lib/auth";

export async function POST(req: Request) {
  if (!authReady()) {
    return NextResponse.json(
      { ok: false, error: "O painel ainda não está ativado: falta conectar o armazenamento (Vercel Blob) ao projeto na Vercel." },
      { status: 503 },
    );
  }
  const { email, password } = await req.json().catch(() => ({}));
  if (typeof email !== "string" || typeof password !== "string" || !(await checkPassword(email.trim(), password.trim()))) {
    return NextResponse.json({ ok: false, error: "Email ou senha incorretos." }, { status: 401 });
  }
  await createSession(email.trim());
  return NextResponse.json({ ok: true });
}
