"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { supabase, SUPABASE_ANON, SUPABASE_URL } from "@/lib/supabase";

const label = "font-cond italic uppercase tracking-[0.2em] text-xs text-silver-dark mb-2 block";
const input =
  "w-full bg-ink border border-line text-white px-4 py-3 text-base focus:outline-none focus:border-silver transition-colors";

/** Conta: trocar a própria senha e criar o acesso de outro administrador. */
export function AccountPanel() {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [pass2, setPass2] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const [newEmail, setNewEmail] = useState("");
  const [newPass, setNewPass] = useState("");
  const [newMsg, setNewMsg] = useState("");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? ""));
  }, []);

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    if (pass.length < 8) return setMsg("A senha precisa ter pelo menos 8 caracteres.");
    if (pass !== pass2) return setMsg("As senhas não são iguais.");
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: pass });
    setBusy(false);
    if (error) return setMsg("Erro: " + error.message);
    setPass(""); setPass2("");
    setMsg("✓ Senha alterada.");
  }

  async function createAdmin(e: React.FormEvent) {
    e.preventDefault();
    setNewMsg("");
    if (newPass.length < 8) return setNewMsg("A senha precisa ter pelo menos 8 caracteres.");
    setCreating(true);
    // Cliente separado para não trocar a sessão de quem está logado agora.
    const temp = createClient(SUPABASE_URL, SUPABASE_ANON, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: "theus-novo-admin" },
    });
    const { data, error } = await temp.auth.signUp({
      email: newEmail.trim(),
      password: newPass,
      options: { emailRedirectTo: `${window.location.origin}/admin/login` },
    });
    setCreating(false);
    if (error) {
      if (/signups? not allowed|disabled/i.test(error.message)) {
        return setNewMsg("O Supabase está com cadastro de novos usuários desligado. Crie o usuário no painel do Supabase (Authentication → Users → Add user).");
      }
      if (/already registered|already exists/i.test(error.message)) {
        return setNewMsg("Esse email já tem acesso. Se ele esqueceu a senha, use a opção de trocar senha logado na conta dele.");
      }
      return setNewMsg("Erro: " + error.message);
    }
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      return setNewMsg("Esse email já tem acesso.");
    }
    setNewEmail(""); setNewPass("");
    setNewMsg(
      data.session
        ? "✓ Acesso criado. Já pode entrar em /admin com esse email e senha."
        : "✓ Acesso criado. Foi enviado um email de confirmação: ele precisa clicar no link do email antes do primeiro login.",
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="bg-graphite border border-line p-5">
        <p className={label}>Conectado como</p>
        <p className="text-white font-cond italic text-xl break-all">{email || "..."}</p>
      </div>

      <form onSubmit={changePassword} className="bg-graphite border border-line p-5 flex flex-col gap-4">
        <h3 className="font-cond italic font-bold uppercase text-white">Trocar minha senha</h3>
        <label><span className={label}>Nova senha</span><input type="password" autoComplete="new-password" value={pass} onChange={(e) => setPass(e.target.value)} className={input} /></label>
        <label><span className={label}>Repita a nova senha</span><input type="password" autoComplete="new-password" value={pass2} onChange={(e) => setPass2(e.target.value)} className={input} /></label>
        {msg && <p className="text-sm text-silver">{msg}</p>}
        <button disabled={busy} className="btn-chrome disabled:opacity-40">{busy ? "Salvando..." : "Trocar senha"}</button>
      </form>

      <form onSubmit={createAdmin} className="bg-graphite border border-line p-5 flex flex-col gap-4">
        <h3 className="font-cond italic font-bold uppercase text-white">Criar acesso para outro email</h3>
        <p className="text-sm text-silver-dark">A pessoa entra em /admin com este email e senha e pode editar tudo.</p>
        <label><span className={label}>Email</span><input type="email" required value={newEmail} onChange={(e) => setNewEmail(e.target.value)} className={input} placeholder="email@exemplo.com" /></label>
        <label><span className={label}>Senha</span><input type="text" required value={newPass} onChange={(e) => setNewPass(e.target.value)} className={input} autoComplete="off" /></label>
        {newMsg && <p className="text-sm text-silver">{newMsg}</p>}
        <button disabled={creating} className="btn-chrome disabled:opacity-40">{creating ? "Criando..." : "Criar acesso"}</button>
      </form>
    </div>
  );
}
