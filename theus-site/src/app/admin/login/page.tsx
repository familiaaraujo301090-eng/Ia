"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { ADMIN_EMAILS } from "@/data/site";

type Mode = "entrar" | "primeiro" | "esqueci";

export default function AdminLogin() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("entrar");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  function go(m: Mode) { setMode(m); setError(""); setInfo(""); }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError(""); setInfo("");
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) {
      setLoading(false);
      if (/not confirmed/i.test(error.message)) return setError("Confirme o email antes: abra o email de confirmação e toque no link.");
      return setError("Email ou senha incorretos. Se é o primeiro acesso, toque em “Primeiro acesso” abaixo.");
    }
    router.push("/admin");
  }

  async function handleFirstAccess(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setInfo("");
    const mail = email.trim().toLowerCase();
    if (!ADMIN_EMAILS.includes(mail)) return setError("Este email não está autorizado como administrador do site.");
    if (password.length < 8) return setError("A senha precisa ter pelo menos 8 caracteres.");
    if (password !== password2) return setError("As senhas não são iguais.");
    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email: mail,
      password,
      options: { emailRedirectTo: `${window.location.origin}/admin` },
    });
    setLoading(false);
    if (error) {
      if (/already registered|already exists/i.test(error.message)) return setError("Este email já tem acesso. Use “Entrar” ou “Esqueci a senha”.");
      if (/signups? not allowed|disabled/i.test(error.message)) return setError("O cadastro está desligado no Supabase. O usuário precisa ser criado no painel do Supabase (Authentication → Users → Add user).");
      return setError("Erro: " + error.message);
    }
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      return setError("Este email já tem acesso. Use “Entrar” ou “Esqueci a senha”.");
    }
    if (data.session) { router.push("/admin"); return; }
    setInfo("Acesso criado! Enviamos um email de confirmação. Abra o email, toque no link e depois entre aqui com a senha que você criou.");
    go("entrar");
    setInfo("Acesso criado! Enviamos um email de confirmação. Abra o email, toque no link e depois entre aqui com a senha que você criou.");
  }

  async function handleForgot(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setInfo("");
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/admin/nova-senha` });
    setLoading(false);
    if (error) return setError("Erro: " + error.message);
    setInfo("Se este email tiver acesso, chegará um link para criar uma nova senha. Veja também a caixa de spam.");
  }

  const input = "w-full bg-graphite border border-line text-white px-4 py-3 text-base focus:outline-none focus:border-silver transition-colors";
  const lbl = "block font-cond italic uppercase tracking-[0.2em] text-xs text-silver-dark mb-2";
  const titles: Record<Mode, string> = { entrar: "Área do barbeiro", primeiro: "Primeiro acesso", esqueci: "Esqueci a senha" };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 smoke-bottom">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-10">
          <div className="relative w-[220px] aspect-[1709/655]">
            <Image src="/img/logo.png" alt="Theus Barbearia" fill sizes="220px" className="object-contain" priority />
          </div>
          <p className="mt-4 font-cond italic uppercase tracking-[0.35em] text-xs text-silver-dark">{titles[mode]}</p>
        </div>

        <form onSubmit={mode === "entrar" ? handleLogin : mode === "primeiro" ? handleFirstAccess : handleForgot} className="flex flex-col gap-4">
          {mode === "primeiro" && (
            <p className="text-sm text-silver-dark">Crie a senha do painel. Só o email autorizado do Theus pode criar o acesso.</p>
          )}
          <div>
            <label htmlFor="email" className={lbl}>Email</label>
            <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required className={input} />
          </div>
          {mode !== "esqueci" && (
            <div>
              <label htmlFor="senha" className={lbl}>{mode === "primeiro" ? "Crie uma senha" : "Senha"}</label>
              <input id="senha" type="password" autoComplete={mode === "primeiro" ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} required className={input} />
            </div>
          )}
          {mode === "primeiro" && (
            <div>
              <label htmlFor="senha2" className={lbl}>Repita a senha</label>
              <input id="senha2" type="password" autoComplete="new-password" value={password2} onChange={(e) => setPassword2(e.target.value)} required className={input} />
            </div>
          )}
          {error && <p className="text-red-400 text-sm">{error}</p>}
          {info && <p className="text-green-400 text-sm">{info}</p>}
          <button type="submit" disabled={loading} className="btn-chrome mt-2 disabled:opacity-50">
            {loading ? "Aguarde..." : mode === "entrar" ? "Entrar" : mode === "primeiro" ? "Criar meu acesso" : "Enviar link"}
          </button>
        </form>

        <div className="flex justify-between mt-6 text-sm">
          {mode !== "entrar" ? (
            <button onClick={() => go("entrar")} className="text-silver-dark hover:text-white">← Entrar</button>
          ) : (
            <button onClick={() => go("primeiro")} className="text-silver hover:text-white underline underline-offset-4">Primeiro acesso</button>
          )}
          {mode !== "esqueci" && (
            <button onClick={() => go("esqueci")} className="text-silver-dark hover:text-white">Esqueci a senha</button>
          )}
        </div>

        <Link href="/" className="block text-center mt-10 text-xs text-silver-dark hover:text-silver">← Voltar ao site</Link>
      </div>
    </div>
  );
}
