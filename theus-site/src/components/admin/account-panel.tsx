"use client";

import { useState } from "react";
import { api } from "@/lib/admin-client";

const label = "font-cond italic uppercase tracking-[0.2em] text-xs text-silver-dark mb-2 block";
const input =
  "w-full bg-ink border border-line text-white px-4 py-3 text-base focus:outline-none focus:border-silver transition-colors";

/** Conta: trocar a própria senha e criar o acesso de outro administrador. */
export function AccountPanel({ email }: { email: string }) {
  const [current, setCurrent] = useState("");
  const [pass, setPass] = useState("");
  const [pass2, setPass2] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const [newEmail, setNewEmail] = useState("");
  const [newPass, setNewPass] = useState("");
  const [newMsg, setNewMsg] = useState("");
  const [creating, setCreating] = useState(false);

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    if (pass.length < 8) return setMsg("A nova senha precisa ter pelo menos 8 caracteres.");
    if (pass !== pass2) return setMsg("As senhas novas não são iguais.");
    setBusy(true);
    try {
      await api("/api/admin/account", { method: "POST", json: { action: "password", current, next: pass } });
      setCurrent(""); setPass(""); setPass2("");
      setMsg("✓ Senha alterada.");
    } catch (err) {
      setMsg((err as Error).message);
    }
    setBusy(false);
  }

  async function createAdmin(e: React.FormEvent) {
    e.preventDefault();
    setNewMsg("");
    setCreating(true);
    try {
      await api("/api/admin/account", { method: "POST", json: { action: "add", email: newEmail, password: newPass } });
      setNewMsg(`✓ Acesso criado. ${newEmail.trim()} já pode entrar em /admin com essa senha.`);
      setNewEmail(""); setNewPass("");
    } catch (err) {
      setNewMsg((err as Error).message);
    }
    setCreating(false);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="bg-graphite border border-line p-5">
        <p className={label}>Conectado como</p>
        <p className="text-white font-cond italic text-xl break-all">{email}</p>
      </div>

      <form onSubmit={changePassword} className="bg-graphite border border-line p-5 flex flex-col gap-4">
        <h3 className="font-cond italic font-bold uppercase text-white">Trocar minha senha</h3>
        <label><span className={label}>Senha atual</span><input type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} className={input} required /></label>
        <label><span className={label}>Nova senha</span><input type="password" autoComplete="new-password" value={pass} onChange={(e) => setPass(e.target.value)} className={input} required /></label>
        <label><span className={label}>Repita a nova senha</span><input type="password" autoComplete="new-password" value={pass2} onChange={(e) => setPass2(e.target.value)} className={input} required /></label>
        {msg && <p className="text-sm text-silver">{msg}</p>}
        <button disabled={busy} className="btn-chrome disabled:opacity-40">{busy ? "Salvando..." : "Trocar senha"}</button>
      </form>

      <form onSubmit={createAdmin} className="bg-graphite border border-line p-5 flex flex-col gap-4">
        <h3 className="font-cond italic font-bold uppercase text-white">Criar acesso para outra pessoa</h3>
        <p className="text-sm text-silver-dark">A pessoa entra em /admin com este email e senha e pode editar tudo.</p>
        <label><span className={label}>Email</span><input type="email" required value={newEmail} onChange={(e) => setNewEmail(e.target.value)} className={input} placeholder="email@exemplo.com" /></label>
        <label><span className={label}>Senha (mínimo 8 caracteres)</span><input type="text" required value={newPass} onChange={(e) => setNewPass(e.target.value)} className={input} autoComplete="off" /></label>
        {newMsg && <p className="text-sm text-silver">{newMsg}</p>}
        <button disabled={creating} className="btn-chrome disabled:opacity-40">{creating ? "Criando..." : "Criar acesso"}</button>
      </form>
    </div>
  );
}
