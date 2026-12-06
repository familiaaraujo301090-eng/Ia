"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BUCKET, isPromoLive, supabase, type Haircut, type Promotion } from "@/lib/supabase";
import { CATEGORIAS_SUGERIDAS } from "@/data/site";
import { SiteEditor } from "@/components/admin/site-editor";
import { AccountPanel } from "@/components/admin/account-panel";

const label = "font-cond italic uppercase tracking-[0.2em] text-xs text-silver-dark mb-2 block";
const input =
  "w-full bg-ink border border-line text-white px-4 py-3 text-base focus:outline-none focus:border-silver transition-colors";
const smallBtn =
  "text-xs font-cond italic uppercase tracking-wider border border-line px-3 py-1.5 text-silver-dark hover:text-white hover:border-silver-dark transition-colors";

async function uploadPhoto(file: File, prefix = "") {
  const ext = file.name.split(".").pop() ?? "jpg";
  const path = `${prefix}${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type, upsert: true });
  if (error) throw error;
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

// ── Formulário de corte ─────────────────────────────────────────────
function HaircutForm({ initial, categories, onSave, onCancel }: {
  initial?: Partial<Haircut>; categories: string[]; onSave: () => void; onCancel: () => void;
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
    const { error } = initial?.id
      ? await supabase.from("haircuts").update(row).eq("id", initial.id)
      : await supabase.from("haircuts").insert(row);
    setSaving(false);
    if (error) return alert("Erro ao salvar: " + error.message);
    onSave();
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
function PromoForm({ initial, onSave, onCancel }: { initial?: Partial<Promotion>; onSave: () => void; onCancel: () => void }) {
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
    const { error } = initial?.id
      ? await supabase.from("promotions").update(row).eq("id", initial.id)
      : await supabase.from("promotions").insert(row);
    setSaving(false);
    if (error) return alert("Erro ao salvar: " + error.message);
    onSave();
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

  async function load() {
    setLoading(true);
    const [{ data: c }, { data: p }] = await Promise.all([
      supabase.from("haircuts").select("*").order("display_order"),
      supabase.from("promotions").select("*").order("created_at", { ascending: false }),
    ]);
    setCuts((c as Haircut[]) ?? []);
    setPromos((p as Promotion[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) load();
      else router.push("/admin/login");
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function deleteCut(id: string, url: string) {
    if (!confirm("Excluir este corte?")) return;
    const path = url.split(`/${BUCKET}/`)[1];
    await Promise.all([
      supabase.from("haircuts").delete().eq("id", id),
      path ? supabase.storage.from(BUCKET).remove([path]) : Promise.resolve(),
    ]);
    load();
  }

  async function deletePromo(id: string) {
    if (!confirm("Excluir esta promoção?")) return;
    await supabase.from("promotions").delete().eq("id", id);
    load();
  }

  async function togglePromo(p: Promotion) {
    await supabase.from("promotions").update({ active: !p.active }).eq("id", p.id);
    load();
  }

  async function logout() {
    await supabase.auth.signOut();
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

        {tab === "site" && <SiteEditor />}
        {tab === "conta" && <AccountPanel />}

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
                <HaircutForm categories={categories} onSave={() => { setAddingCut(false); load(); }} onCancel={() => setAddingCut(false)} />
              </div>
            )}
            <div className="flex flex-col gap-3">
              {cuts.map((c) =>
                editCut?.id === c.id ? (
                  <HaircutForm key={c.id} initial={c} categories={categories} onSave={() => { setEditCut(null); load(); }} onCancel={() => setEditCut(null)} />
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
                <PromoForm onSave={() => { setAddingPromo(false); load(); }} onCancel={() => setAddingPromo(false)} />
              </div>
            )}
            <div className="flex flex-col gap-3">
              {promos.length === 0 && !addingPromo && <p className="text-center text-silver-dark py-10 text-sm">Nenhuma promoção cadastrada.</p>}
              {promos.map((p) =>
                editPromo?.id === p.id ? (
                  <PromoForm key={p.id} initial={p} onSave={() => { setEditPromo(null); load(); }} onCancel={() => setEditPromo(null)} />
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
