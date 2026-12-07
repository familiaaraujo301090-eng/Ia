"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

/** Página aberta pelo link do email "Esqueci a senha". */
export default function NovaSenha() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [pass, setPass] = useState("");
  const [pass2, setPass2] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (session && (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN" || event === "INITIAL_SESSION")) setReady(true);
    });
    supabase.auth.getSession().then(({ data: d }) => d.session && setReady(true));
    return () => data.subscription.unsubscribe();
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    if (pass.length < 8) return setMsg("A senha precisa ter pelo menos 8 caracteres.");
    if (pass !== pass2) return setMsg("As senhas não são iguais.");
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: pass });
    setBusy(false);
    if (error) return setMsg("Erro: " + error.message);
    router.push("/admin");
  }

  const input = "w-full bg-graphite border border-line text-white px-4 py-3 text-base focus:outline-none focus:border-silver";
  const lbl = "block font-cond italic uppercase tracking-[0.2em] text-xs text-silver-dark mb-2";

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-10">
          <div className="relative w-[220px] aspect-[1709/655]">
            <Image src="/img/logo.png" alt="Theus Barbearia" fill sizes="220px" className="object-contain" priority />
          </div>
          <p className="mt-4 font-cond italic uppercase tracking-[0.35em] text-xs text-silver-dark">Nova senha</p>
        </div>
        {!ready ? (
          <p className="text-center text-silver-dark text-sm">Abra esta página pelo link que chegou no seu email.</p>
        ) : (
          <form onSubmit={save} className="flex flex-col gap-4">
            <label><span className={lbl}>Nova senha</span><input type="password" autoComplete="new-password" value={pass} onChange={(e) => setPass(e.target.value)} className={input} /></label>
            <label><span className={lbl}>Repita a senha</span><input type="password" autoComplete="new-password" value={pass2} onChange={(e) => setPass2(e.target.value)} className={input} /></label>
            {msg && <p className="text-red-400 text-sm">{msg}</p>}
            <button disabled={busy} className="btn-chrome disabled:opacity-50">{busy ? "Salvando..." : "Salvar e entrar"}</button>
          </form>
        )}
      </div>
    </div>
  );
}
