"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setError("Email ou senha incorretos.");
      setLoading(false);
      return;
    }
    router.push("/admin");
  }

  const input =
    "w-full bg-graphite border border-line text-white px-4 py-3 text-base focus:outline-none focus:border-silver transition-colors";

  return (
    <div className="min-h-screen flex items-center justify-center px-4 smoke-bottom">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-10">
          <div className="relative w-[220px] aspect-[1709/655]">
            <Image src="/img/logo.png" alt="Theus Barbearia" fill sizes="220px" className="object-contain" priority />
          </div>
          <p className="mt-4 font-cond italic uppercase tracking-[0.35em] text-xs text-silver-dark">Área do barbeiro</p>
        </div>

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <div>
            <label htmlFor="email" className="block font-cond italic uppercase tracking-[0.2em] text-xs text-silver-dark mb-2">Email</label>
            <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required className={input} />
          </div>
          <div>
            <label htmlFor="senha" className="block font-cond italic uppercase tracking-[0.2em] text-xs text-silver-dark mb-2">Senha</label>
            <input id="senha" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required className={input} />
          </div>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button type="submit" disabled={loading} className="btn-chrome mt-2 disabled:opacity-50">
            {loading ? "Entrando..." : "Entrar"}
          </button>
        </form>

        <Link href="/" className="block text-center mt-8 text-xs text-silver-dark hover:text-silver">← Voltar ao site</Link>
      </div>
    </div>
  );
}
