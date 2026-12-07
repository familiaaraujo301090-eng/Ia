"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/admin-client";

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [forgot, setForgot] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await api("/api/admin/login", { method: "POST", json: { email, password } });
      router.push("/admin");
    } catch (err) {
      setError((err as Error).message);
      setLoading(false);
    }
  }

  const input = "w-full bg-graphite border border-line text-white px-4 py-3 text-base focus:outline-none focus:border-silver transition-colors";
  const lbl = "block font-cond italic uppercase tracking-[0.2em] text-xs text-silver-dark mb-2";

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 smoke-bottom">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-10">
          <div className="relative w-[220px] aspect-[1709/655]">
            <Image src="/img/logo.png" alt="Theus Barbearia" fill sizes="220px" className="object-contain" priority />
          </div>
          <p className="mt-4 font-cond italic uppercase tracking-[0.35em] text-xs text-silver-dark">Área do barbeiro</p>
        </div>

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <div>
            <label htmlFor="email" className={lbl}>Email</label>
            <input id="email" type="email" autoComplete="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={email} onChange={(e) => setEmail(e.target.value)} required className={input} />
          </div>
          <div>
            <label htmlFor="senha" className={lbl}>Senha</label>
            <input id="senha" type="password" autoComplete="current-password" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={password} onChange={(e) => setPassword(e.target.value)} required className={input} />
          </div>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button type="submit" disabled={loading} className="btn-chrome mt-2 disabled:opacity-50">
            {loading ? "Entrando..." : "Entrar"}
          </button>
        </form>

        <button onClick={() => setForgot(!forgot)} className="block mx-auto mt-6 text-sm text-silver-dark hover:text-white">Esqueci a senha</button>
        {forgot && (
          <p className="mt-3 text-sm text-silver-dark text-center">
            Fale com quem cuida do site: a senha volta para a inicial e você troca de novo na aba Conta.
          </p>
        )}

        <Link href="/" className="block text-center mt-10 text-xs text-silver-dark hover:text-silver">← Voltar ao site</Link>
      </div>
    </div>
  );
}
