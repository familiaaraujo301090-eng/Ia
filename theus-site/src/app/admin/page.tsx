"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { isPromoLive, type Haircut, type Promotion } from "@/lib/types";
import { DEFAULT_CONFIG, type SiteConfig } from "@/lib/config";
import { api, setStorageMode, uploadFile, type StorageMode } from "@/lib/admin-client";
import { CATEGORIAS_SUGERIDAS } from "@/data/site";
import { SiteEditor } from "@/components/admin/site-editor";
import { AccountPanel } from "@/components/admin/account-panel";

const label = "font-cond italic uppercase tracking-[0.2em] text-xs text-silver-dark mb-2 block";
const input =
  "w-full bg-ink border border-line text-white px-4 py-3 text-base focus:outline-none focus:border-silver transition-colors";
const smallBtn =
  "text-xs font-cond italic uppercase tracking-wider border border-line px-3 py-1.5 text-silver-dark hover:text-white hover:border-silver-dark transition-colors";

async function uploadPhoto(file: File, prefix = "") {
  return uploadFile(file, prefix ? "promocoes" : "cortes");
}

// ── Formulário de corte ─────────────────────────────────────────────
type CutRow = Pick<Haircut, "name" | "description" | "category" | "image_url">;
type PromoRow = Pick<Promotion, "title" | "description" | "discount" | "expires_at" | "active" | "image_url">;

function HaircutForm({ initial, categories, onSubmit, onCancel }: {
  initial?: Partial<Haircut>; categories: string[]; onSubmit: (row: CutRow) => Promise<void>; onCancel: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [desc, setDesc] = useState(initial?.description ?? "");
  const [cat, setCat] = useState(initial?.category ?? categories[0] ?? "");
  const [imageUrl, setImageUrl] = useState(initial?.image_url ?? "");
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const shown = preview ?? (imageUrl || null);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    setUploading(true);
    try {
      setImageUrl(await uploadPhoto(file));
    } catch (err) {
      alert("Erro ao enviar foto: " + (err as Error).message);
      setPreview(null);
    }
    setUploading(false);
  }

  async function save() {
    if (!name.trim()) return alert("Digite o nome do corte.");
    if (!imageUrl) return alert("Adicione uma foto.");
    if (uploading) return alert("Aguarde o envio da foto terminar.");
    setSaving(true);
    const row = { name: name.trim(), description: desc, category: cat.trim(), image_url: imageUrl };
    try { await onSubmit(row); } catch (err) { alert((err as Error).message); }
    setSaving(false);
  }

  return (
    <div className="bg-graphite border border-line p-5 flex flex-col gap-4">
      <button
        type="button"
        onClick={() => !uploading && fileRef.current?.click()}
        className="relative w-full aspect-[4/3] overflow-hidden bg-steel border-2 border-dashed border-line hover:border-silver-dark flex items-center justify-center"
      >
        {shown ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={shown} alt="Prévia" className="absolute inset-0 w-full h-full object-cover" />
        ) : (
          <span className="text-center text-silver-dark">
            <span className="block text-4xl mb-2">📷</span>
            <span className="block text-sm font-medium">Toque para escolher a foto</span>
            <span className="block text-xs mt-1">JPG, PNG ou WebP</span>
          </span>
        )}
        {uploading && (
          <span className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center gap-2">
            <span className="w-8 h-8 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            <span className="text-white text-sm">Enviando foto...</span>
          </span>
        )}
        {!uploading && imageUrl && (
          <span className="absolute top-3 right-3 bg-green-600 text-white text-xs font-bold px-2 py-1">✓ Foto salva</span>
        )}
      </button>
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />

      <div>
        <label className={label} htmlFor="hc-name">Nome do corte *</label>
        <input id="hc-name" value={name} onChange={(e) => setName(e.target.value)} className={input} placeholder="ex: Low Fade Cacheado" />
      </div>
      <div>
        <label className={label} htmlFor="hc-cat">Categoria *</label>
        <input id="hc-cat" list="categorias" value={cat} onChange={(e) => setCat(e.target.value)} className={input} placeholder="Escolha ou escreva" />
        <datalist id="categorias">{categories.map((c) => <option key={c} value={c} />)}</datalist>
      </div>
      <div>
        <label className={label} htmlFor="hc-desc">Descrição</label>
        <textarea id="hc-desc" value={desc} onChange={(e) => setDesc(e.target.value)} rows={2} className={`${input} resize-none`} placeholder="Descrição curta do corte..." />
      </div>
      <div className="flex gap-2 pt-1">
        <button onClick={save} disabled={saving || uploading} className="btn-chrome flex-1 disabled:opacity-40">
          {saving ? "Salvando..." : uploading ? "Aguardando foto..." : "Salvar corte"}
        </button>
        <button onClick={onCancel} className="btn-ghost">Cancelar</button>
      </div>
    </div>
  );
}

// ── Formulário de promoção ──────────────────────────────────────────
function PromoForm({ initial, onSubmit, onCancel }: { initial?: Partial<Promotion>; onSubmit: (row: PromoRow) => Promise<void>; onCancel: () => void }) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [desc, setDesc] = useState(initial?.description ?? "");
  const [discount, setDiscount] = useState(initial?.discount ?? "");
  const [expires, setExpires] = useState(initial?.expires_at?.slice(0, 10) ?? "");
  const [active, setActive] = useState(initial?.active ?? true);
  const [imageUrl, setImageUrl] = useState(initial?.image_url ?? "");
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const shown = preview ?? (imageUrl || null);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    setUploading(true);
    try {
      setImageUrl(await uploadPhoto(file, "promo-"));
    } catch (err) {
      alert("Erro ao enviar foto: " + (err as Error).message);
      setPreview(null);
    }
    setUploading(false);
  }

  async function save() {
    if (!title.trim()) return alert("Título é obrigatório.");
    if (uploading) return alert("Aguarde o envio da foto terminar.");
    setSaving(true);
    const row = { title: title.trim(), description: desc, discount, expires_at: expires || null, active, image_url: imageUrl || null };
    try { await onSubmit(row); } catch (err) { alert((err as Error).message); }
    setSaving(false);
  }

  return (
    <div className="bg-graphite border border-line p-5 flex flex-col gap-4">
      <div>
        <span className={label}>Foto da promoção (opcional)</span>
        {shown ? (
          <div className="relative aspect-[16/7] overflow-hidden bg-steel">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={shown} alt="Prévia" className="w-full h-full object-cover" />
            {uploading ? (
              <div className="absolute inset-0 bg-black/70 flex items-center justify-center text-white text-sm">Enviando...</div>
            ) : (
              <button onClick={() => { setImageUrl(""); setPreview(null); }} aria-label="Remover foto" className="absolute top-2 right-2 bg-black/70 text-white w-8 h-8">✕</button>
            )}
          </div>
        ) : (
          <button onClick={() => fileRef.current?.click()} className="w-full border-2 border-dashed border-line hover:border-silver-dark py-5 text-silver-dark hover:text-white text-sm">
            📷 Adicionar foto
          </button>
        )}
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
      </div>
      <div>
        <label className={label} htmlFor="pr-title">Título *</label>
        <input id="pr-title" value={title} onChange={(e) => setTitle(e.target.value)} className={input} placeholder="ex: Corte + Barba" />
      </div>
      <div>
        <label className={label} htmlFor="pr-disc">Desconto</label>
        <input id="pr-disc" value={discount} onChange={(e) => setDiscount(e.target.value)} className={input} placeholder="ex: R$ 10 off ou 20%" />
      </div>
      <div>
        <label className={label} htmlFor="pr-desc">Descrição</label>
        <textarea id="pr-desc" value={desc} onChange={(e) => setDesc(e.target.value)} rows={2} className={`${input} resize-none`} placeholder="Detalhes da promoção..." />
      </div>
      <div>
        <label className={label} htmlFor="pr-exp">Válida até</label>
        <input id="pr-exp" type="date" value={expires} onChange={(e) => setExpires(e.target.value)} className={input} />
      </div>
      <label className="flex items-center gap-3 cursor-pointer select-none">
        <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="w-5 h-5 accent-white" />
        <span className="text-sm text-white">Promoção ativa (aparece no site)</span>
      </label>
      <div className="flex gap-2 pt-1">
        <button onClick={save} disabled={saving || uploading} className="btn-chrome flex-1 disabled:opacity-40">
          {saving ? "Salvando..." : uploading ? "Aguardando foto..." : "Salvar promoção"}
        </button>
        <button onClick={onCancel} className="btn-ghost">Cancelar</button>
      </div>
    </div>
  );
}

// ── Painel ──────────────────────────────────────────────────────────
export default function AdminPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"site" | "cortes" | "promocoes" | "conta">("site");
  const [cuts, setCuts] = useState<Haircut[]>([]);
  const [promos, setPromos] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [addingCut, setAddingCut] = useState(false);
  const [addingPromo, setAddingPromo] = useState(false);
  const [editCut, setEditCut] = useState<Haircut | null>(null);
  const [editPromo, setEditPromo] = useState<Promotion | null>(null);

  const [email, setEmail] = useState("");
  const [config, setConfig] = useState<SiteConfig>(DEFAULT_CONFIG);

  async function load() {
    const d = await api<{ config: SiteConfig; haircuts: Haircut[]; promotions: Promotion[] }>("/api/admin/data");
    setConfig(d.config);
    setCuts([...d.haircuts].sort((a, b) => a.display_order - b.display_order));
    setPromos([...d.promotions].sort((a, b) => b.created_at.localeCompare(a.created_at)));
  }

  useEffect(() => {
    api<{ email: string; storage: StorageMode }>("/api/admin/me")
      .then(async (me) => {
        setEmail(me.email);
        setStorageMode(me.storage);
        await load();
        setLoading(false);
      })
      .catch(() => router.push("/admin/login"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function saveCuts(next: Haircut[], removedFiles: string[] = []) {
    const ordered = next.map((c, i) => ({ ...c, display_order: i }));
    await api("/api/admin/data?kind=haircuts", { method: "PUT", json: { data: ordered, removedFiles } });
    setCuts(ordered);
  }

  async function savePromos(next: Promotion[], removedFiles: string[] = []) {
    await api("/api/admin/data?kind=promotions", { method: "PUT", json: { data: next, removedFiles } });
    setPromos(next);
  }

  async function submitCut(row: CutRow, id?: string) {
    if (id) {
      const old = cuts.find((c) => c.id === id);
      await saveCuts(cuts.map((c) => (c.id === id ? { ...c, ...row } : c)), old && old.image_url !== row.image_url ? [old.image_url] : []);
      setEditCut(null);
    } else {
      const cut: Haircut = { id: crypto.randomUUID(), ...row, display_order: 0, created_at: new Date().toISOString() };
      await saveCuts([cut, ...cuts]);
      setAddingCut(false);
    }
  }

  async function submitPromo(row: PromoRow, id?: string) {
    if (id) {
      const old = promos.find((p) => p.id === id);
      await savePromos(promos.map((p) => (p.id === id ? { ...p, ...row } : p)), old?.image_url && old.image_url !== row.image_url ? [old.image_url] : []);
      setEditPromo(null);
    } else {
      const promo: Promotion = { id: crypto.randomUUID(), ...row, created_at: new Date().toISOString() };
      await savePromos([promo, ...promos]);
      setAddingPromo(false);
    }
  }

  async function moveCut(i: number, d: number) {
    const j = i + d;
    if (j < 0 || j >= cuts.length) return;
    const next = [...cuts];
    [next[i], next[j]] = [next[j], next[i]];
    try { await saveCuts(next); } catch (err) { alert((err as Error).message); }
  }

  async function deleteCut(id: string, url: string) {
    if (!confirm("Excluir este corte?")) return;
    try { await saveCuts(cuts.filter((c) => c.id !== id), [url]); } catch (err) { alert((err as Error).message); }
  }

  async function deletePromo(id: string) {
    if (!confirm("Excluir esta promoção?")) return;
    const old = promos.find((p) => p.id === id);
    try { await savePromos(promos.filter((p) => p.id !== id), old?.image_url ? [old.image_url] : []); } catch (err) { alert((err as Error).message); }
  }

  async function togglePromo(p: Promotion) {
    try { await savePromos(promos.map((x) => (x.id === p.id ? { ...x, active: !x.active } : x))); } catch (err) { alert((err as Error).message); }
  }

  async function logout() {
    await api("/api/admin/logout", { method: "POST" }).catch(() => {});
    router.push("/admin/login");
  }

  const categories = Array.from(new Set([...CATEGORIAS_SUGERIDAS, ...cuts.map((c) => c.category).filter(Boolean)]));

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24">
      <header className="sticky top-0 z-10 bg-ink/95 backdrop-blur border-b border-line px-4 py-3 flex items-center justify-between">
        <Link href="/" className="relative block w-[110px] aspect-[1709/655]" aria-label="Ver o site">
          <Image src="/img/logo.png" alt="Theus Barbearia" fill sizes="110px" className="object-contain" />
        </Link>
        <p className="font-cond italic uppercase tracking-[0.3em] text-xs text-silver-dark hidden sm:block">Painel do barbeiro</p>
        <button onClick={logout} className={smallBtn}>Sair</button>
      </header>

      <div className="max-w-2xl mx-auto px-4 pt-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-7">
          {([
            ["site", "Site"],
            ["cortes", `Cortes (${cuts.length})`],
            ["promocoes", `Promoções (${promos.length})`],
            ["conta", "Conta"],
          ] as const).map(([t, l]) => (
            <button key={t} onClick={() => setTab(t)} className={tab === t ? "btn-chrome !py-3 !px-2 text-sm" : "btn-ghost !py-3 !px-2 text-sm !text-silver-dark"}>
              {l}
            </button>
          ))}
        </div>

        {tab === "site" && <SiteEditor initial={config} />}
        {tab === "conta" && <AccountPanel email={email} />}

        {tab === "cortes" && (
          <div>
            {!addingCut && (
              <button
                onClick={() => { setAddingCut(true); setEditCut(null); }}
                className="w-full mb-5 border-2 border-dashed border-line hover:border-silver text-silver-dark hover:text-white py-5 font-cond italic font-bold uppercase tracking-wider"
              >
                + Adicionar novo corte
              </button>
            )}
            {addingCut && (
              <div className="mb-5">
                <HaircutForm categories={categories} onSubmit={(row) => submitCut(row)} onCancel={() => setAddingCut(false)} />
              </div>
            )}
            <div className="flex flex-col gap-3">
              {cuts.map((c) =>
                editCut?.id === c.id ? (
                  <HaircutForm key={c.id} initial={c} categories={categories} onSubmit={(row) => submitCut(row, c.id)} onCancel={() => setEditCut(null)} />
                ) : (
                  <div key={c.id} className="bg-graphite border border-line flex overflow-hidden">
                    <div className="relative w-24 h-24 shrink-0 bg-steel">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={c.image_url} alt={c.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 p-3 flex flex-col justify-between min-w-0">
                      <div>
                        <p className="font-cond italic font-bold uppercase text-white truncate">{c.name}</p>
                        <p className="text-xs text-silver-dark">{c.category}</p>
                      </div>
                      <div className="flex gap-2 mt-2">
                        <button onClick={() => moveCut(cuts.indexOf(c), -1)} disabled={cuts.indexOf(c) === 0} className={`${smallBtn} disabled:opacity-30`} aria-label="Subir">↑</button>
                        <button onClick={() => moveCut(cuts.indexOf(c), 1)} disabled={cuts.indexOf(c) === cuts.length - 1} className={`${smallBtn} disabled:opacity-30`} aria-label="Descer">↓</button>
                        <button onClick={() => { setEditCut(c); setAddingCut(false); }} className={smallBtn}>Editar</button>
                        <button onClick={() => deleteCut(c.id, c.image_url)} className={`${smallBtn} !text-red-400/80 !border-red-500/30`}>Excluir</button>
                      </div>
                    </div>
                  </div>
                ),
              )}
              {cuts.length === 0 && !addingCut && <p className="text-center text-silver-dark py-10 text-sm">Nenhum corte cadastrado.</p>}
            </div>
          </div>
        )}

        {tab === "promocoes" && (
          <div>
            {!addingPromo && (
              <button
                onClick={() => { setAddingPromo(true); setEditPromo(null); }}
                className="w-full mb-5 border-2 border-dashed border-line hover:border-silver text-silver-dark hover:text-white py-5 font-cond italic font-bold uppercase tracking-wider"
              >
                + Adicionar promoção
              </button>
            )}
            {addingPromo && (
              <div className="mb-5">
                <PromoForm onSubmit={(row) => submitPromo(row)} onCancel={() => setAddingPromo(false)} />
              </div>
            )}
            <div className="flex flex-col gap-3">
              {promos.length === 0 && !addingPromo && <p className="text-center text-silver-dark py-10 text-sm">Nenhuma promoção cadastrada.</p>}
              {promos.map((p) =>
                editPromo?.id === p.id ? (
                  <PromoForm key={p.id} initial={p} onSubmit={(row) => submitPromo(row, p.id)} onCancel={() => setEditPromo(null)} />
                ) : (
                  <div key={p.id} className="bg-graphite border border-line p-4">
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-cond italic font-bold uppercase text-white">{p.title}</h3>
                          {p.discount && <span className="text-xs bg-white/10 text-white px-2 py-0.5">{p.discount}</span>}
                        </div>
                        {p.description && <p className="text-silver-dark text-xs mt-1">{p.description}</p>}
                        {p.expires_at && (
                          <p className="text-silver-dark text-xs mt-1">
                            Válida até {new Date(p.expires_at + "T12:00:00").toLocaleDateString("pt-BR")}
                          </p>
                        )}
                      </div>
                      <span className={`text-xs px-2 py-1 shrink-0 ${isPromoLive(p) ? "bg-green-500/20 text-green-400" : "bg-line text-silver-dark"}`}>
                        {p.active ? (isPromoLive(p) ? "No site" : "Vencida") : "Pausada"}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => togglePromo(p)} className={smallBtn}>{p.active ? "Pausar" : "Ativar"}</button>
                      <button onClick={() => { setEditPromo(p); setAddingPromo(false); }} className={smallBtn}>Editar</button>
                      <button onClick={() => deletePromo(p.id)} className={`${smallBtn} !text-red-400/80 !border-red-500/30`}>Excluir</button>
                    </div>
                  </div>
                ),
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
