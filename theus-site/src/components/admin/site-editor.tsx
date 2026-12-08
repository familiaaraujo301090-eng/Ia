"use client";

import { useEffect, useRef, useState } from "react";
import { api, uploadFile as sendFile } from "@/lib/admin-client";
import { BUILTIN_SECTIONS, DEFAULT_CONFIG, normalizeLayout, type CustomSection, type Pacote, type PacoteItem, type SiteConfig, type Stat } from "@/lib/config";

const label = "font-cond italic uppercase tracking-[0.2em] text-xs text-silver-dark mb-2 block";
const input =
  "w-full bg-ink border border-line text-white px-4 py-3 text-base focus:outline-none focus:border-silver transition-colors";
const small =
  "text-xs font-cond italic uppercase tracking-wider border border-line px-3 py-2 text-silver-dark hover:text-white hover:border-silver-dark transition-colors disabled:opacity-30";

function Field({ title, value, onChange, area, placeholder, hint }: {
  title: string; value: string; onChange: (v: string) => void; area?: boolean; placeholder?: string; hint?: string;
}) {
  return (
    <label className="block">
      <span className={label}>{title}</span>
      {area ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)} rows={3} className={`${input} resize-y`} placeholder={placeholder} />
      ) : (
        <input value={value} onChange={(e) => onChange(e.target.value)} className={input} placeholder={placeholder} />
      )}
      {hint && <span className="block text-xs text-silver-dark mt-1">{hint}</span>}
    </label>
  );
}

function Block({ title, children, open = false }: { title: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details open={open} className="bg-graphite border border-line group">
      <summary className="cursor-pointer list-none px-5 py-4 flex items-center justify-between font-cond italic font-bold uppercase tracking-wider text-white">
        {title}
        <span className="text-silver-dark group-open:rotate-90 transition-transform">›</span>
      </summary>
      <div className="px-5 pb-5 flex flex-col gap-4">{children}</div>
    </details>
  );
}

function move<T>(list: T[], i: number, d: number) {
  const j = i + d;
  if (j < 0 || j >= list.length) return list;
  const out = [...list];
  [out[i], out[j]] = [out[j], out[i]];
  return out;
}

function StatsEditor({ stats, onChange }: { stats: Stat[]; onChange: (s: Stat[]) => void }) {
  return (
    <div className="grid gap-2">
      {stats.map((st, i) => (
        <div key={i} className="grid grid-cols-2 gap-2">
          <input value={st.valor} onChange={(e) => onChange(stats.map((x, k) => (k === i ? { ...x, valor: e.target.value } : x)))} className={input} placeholder="Valor (ex.: 5,0 ★)" />
          <input value={st.rotulo} onChange={(e) => onChange(stats.map((x, k) => (k === i ? { ...x, rotulo: e.target.value } : x)))} className={input} placeholder="Legenda (ex.: Google)" />
        </div>
      ))}
    </div>
  );
}

async function uploadFile(file: File, prefix: string) {
  return sendFile(file, prefix);
}

function PhotoField({ title, value, fallback, onChange }: { title: string; value: string; fallback: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    try { onChange(await uploadFile(file, "site")); } catch (err) { alert("Erro ao enviar foto: " + (err as Error).message); }
    setBusy(false);
  }
  return (
    <div>
      <span className={label}>{title}</span>
      <div className="flex gap-3 items-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {value ? (
          <img src={value} alt="" className="w-24 h-24 object-cover bg-steel border border-line" />
        ) : (
          <span className="w-24 h-24 flex items-center justify-center text-xs text-silver-dark bg-steel border border-dashed border-line">Sem foto</span>
        )}
        <div className="flex flex-col gap-2">
          <button type="button" onClick={() => ref.current?.click()} disabled={busy} className={small}>{busy ? "Enviando..." : "Trocar foto"}</button>
          {value !== fallback && <button type="button" onClick={() => onChange(fallback)} className={small}>{fallback ? "Voltar à original" : "Remover foto"}</button>}
        </div>
      </div>
      <input ref={ref} type="file" accept="image/*" className="hidden" onChange={pick} />
    </div>
  );
}

/** Lista de fotos: adicionar várias, reordenar e remover. */
function PhotosEditor({ photos, onChange }: { photos: string[]; onChange: (p: string[]) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(0);
  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!files.length) return;
    setBusy(files.length);
    const urls: string[] = [];
    for (const f of files) {
      try { urls.push(await uploadFile(f, "galeria")); } catch (err) { alert(`Erro ao enviar ${f.name}: ` + (err as Error).message); }
      setBusy((n) => n - 1);
    }
    onChange([...photos, ...urls]);
  }
  return (
    <div>
      <span className={label}>Fotos ({photos.length})</span>
      {photos.length > 0 && (
        <div className="grid grid-cols-3 gap-2 mb-3">
          {photos.map((src, i) => (
            <div key={src + i} className="relative border border-line bg-steel">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="w-full aspect-square object-cover" />
              <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/75">
                <button type="button" disabled={i === 0} onClick={() => onChange(move(photos, i, -1))} className="w-9 h-8 text-white disabled:opacity-25" aria-label="Mover para antes">‹</button>
                <button type="button" onClick={() => onChange(photos.filter((_, k) => k !== i))} className="w-9 h-8 text-red-400" aria-label="Remover foto">✕</button>
                <button type="button" disabled={i === photos.length - 1} onClick={() => onChange(move(photos, i, 1))} className="w-9 h-8 text-white disabled:opacity-25" aria-label="Mover para depois">›</button>
              </div>
            </div>
          ))}
        </div>
      )}
      <button type="button" onClick={() => ref.current?.click()} disabled={busy > 0} className="w-full border-2 border-dashed border-line hover:border-silver text-silver-dark hover:text-white py-4 font-cond italic font-bold uppercase disabled:opacity-60">
        {busy > 0 ? `Enviando ${busy} foto(s)...` : "📷 Adicionar fotos"}
      </button>
      <input ref={ref} type="file" accept="image/*" multiple className="hidden" onChange={pick} />
    </div>
  );
}

const VIDEO_SLOTS = [
  ["hero", "Capa (computador, horizontal)"],
  ["heroMobile", "Capa (celular, vertical)"],
  ["maquina", "Sobre — vídeo 1"],
  ["navalha", "Sobre — vídeo 2"],
  ["ferramentas", "Faixa das ferramentas"],
  ["cadeira", "Chamada final (Agende já)"],
] as const;

function VideoField({ title, value, fallback, onChange }: { title: string; value: string; fallback: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 50 * 1024 * 1024) return alert("Vídeo muito grande. Use um arquivo com menos de 50 MB (ideal: menos de 20 MB).");
    setBusy(true);
    try { onChange(await uploadFile(file, "video")); } catch (err) { alert("Erro ao enviar vídeo: " + (err as Error).message); }
    setBusy(false);
  }
  return (
    <div className="border border-line p-3">
      <span className={label}>{title}</span>
      <div className="flex gap-3 items-center">
        <video src={value} muted loop playsInline autoPlay className="w-28 h-28 object-cover bg-steel border border-line" />
        <div className="flex flex-col gap-2">
          <button type="button" onClick={() => ref.current?.click()} disabled={busy} className={small}>{busy ? "Enviando vídeo..." : "Trocar vídeo"}</button>
          {value !== fallback && <button type="button" onClick={() => onChange(fallback)} className={small}>Voltar ao original</button>}
        </div>
      </div>
      <input ref={ref} type="file" accept="video/mp4,video/webm,video/quicktime" className="hidden" onChange={pick} />
    </div>
  );
}

/** Ordem das seções, mostrar/esconder e seções criadas pelo Theus. */
function SectionsEditor({ cfg, set }: { cfg: SiteConfig; set: (c: SiteConfig) => void }) {
  const [editing, setEditing] = useState<string | null>(null);
  const nameOf = (id: string) =>
    BUILTIN_SECTIONS.find((b) => b.id === id)?.nome ?? `✦ ${cfg.customSections.find((c) => c.id === id)?.titulo || "Nova seção"}`;

  function addSection() {
    const id = `secao-${Date.now().toString(36)}`;
    const sec: CustomSection = { id, titulo: "Nova seção", subtitulo: "", texto: "", fotos: [], botao: true };
    set({ ...cfg, customSections: [...cfg.customSections, sec], layout: [...cfg.layout, { id, visivel: true }] });
    setEditing(id);
  }
  function updateSection(id: string, patch: Partial<CustomSection>) {
    set({ ...cfg, customSections: cfg.customSections.map((c) => (c.id === id ? { ...c, ...patch } : c)) });
  }
  function removeSection(id: string) {
    if (!confirm("Apagar esta seção?")) return;
    set({ ...cfg, customSections: cfg.customSections.filter((c) => c.id !== id), layout: cfg.layout.filter((l) => l.id !== id) });
    setEditing(null);
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-silver-dark">A capa fica sempre no topo. Use as setas para mudar a ordem e a caixa para mostrar ou esconder.</p>
      {cfg.layout.map((item, i) => {
        const custom = cfg.customSections.find((c) => c.id === item.id);
        return (
          <div key={item.id} className={`border ${item.visivel ? "border-line" : "border-line/50 opacity-60"}`}>
            <div className="flex items-center gap-2 p-2">
              <input
                type="checkbox"
                aria-label={`Mostrar ${nameOf(item.id)}`}
                checked={item.visivel}
                onChange={(e) => set({ ...cfg, layout: cfg.layout.map((l, k) => (k === i ? { ...l, visivel: e.target.checked } : l)) })}
                className="w-5 h-5 accent-white shrink-0"
              />
              <span className="flex-1 text-white text-sm truncate">{nameOf(item.id)}</span>
              {custom && (
                <button type="button" className={small} onClick={() => setEditing(editing === item.id ? null : item.id)}>
                  {editing === item.id ? "Fechar" : "Editar"}
                </button>
              )}
              <button type="button" className={small} disabled={i === 0} onClick={() => set({ ...cfg, layout: move(cfg.layout, i, -1) })} aria-label="Subir">↑</button>
              <button type="button" className={small} disabled={i === cfg.layout.length - 1} onClick={() => set({ ...cfg, layout: move(cfg.layout, i, 1) })} aria-label="Descer">↓</button>
            </div>
            {custom && editing === item.id && (
              <div className="border-t border-line p-3 flex flex-col gap-3 bg-ink/50">
                <Field title="Título" value={custom.titulo} onChange={(v) => updateSection(custom.id, { titulo: v })} />
                <Field title="Texto pequeno acima do título" value={custom.subtitulo} onChange={(v) => updateSection(custom.id, { subtitulo: v })} />
                <Field title="Texto (pule linha para novo parágrafo)" area value={custom.texto} onChange={(v) => updateSection(custom.id, { texto: v })} />
                <PhotosEditor photos={custom.fotos} onChange={(f) => updateSection(custom.id, { fotos: f })} />
                <label className="flex items-center gap-3 text-white text-sm">
                  <input type="checkbox" checked={custom.botao} onChange={(e) => updateSection(custom.id, { botao: e.target.checked })} className="w-5 h-5 accent-white" />
                  Mostrar botão “Agendar no WhatsApp”
                </label>
                <button type="button" onClick={() => removeSection(custom.id)} className={`${small} !text-red-400/80 !border-red-500/30 self-start`}>Apagar seção</button>
              </div>
            )}
          </div>
        );
      })}
      <button type="button" onClick={addSection} className="mt-2 border-2 border-dashed border-line hover:border-silver text-silver-dark hover:text-white py-3 font-cond italic font-bold uppercase">
        + Criar nova seção
      </button>
    </div>
  );
}

/** Pacotes: serviço principal + serviços que saem mais baratos junto. */
function PackagesEditor({ cfg, set }: { cfg: SiteConfig; set: (c: SiteConfig) => void }) {
  const pk = cfg.pacotes;
  const priceOf = (nome: string) => cfg.servicos.find((s) => s.nome.trim().toLowerCase() === nome.trim().toLowerCase())?.preco ?? "";
  const setItens = (itens: Pacote[]) => set({ ...cfg, pacotes: { ...pk, itens } });
  const upPk = (i: number, patch: Partial<Pacote>) => setItens(pk.itens.map((x, k) => (k === i ? { ...x, ...patch } : x)));
  const empty: Pacote = { nome: "", base: "", descricao: "", itens: [{ nome: "", preco: "", precoDe: "" }], preco: "", precoDe: "", destaque: false, foto: "" };

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-silver-dark">
        Monte os pacotes: o cliente faz um serviço principal e os outros saem mais baratos. Aparecem logo abaixo de “Últimos cortes”.
        Pode criar quantos quiser. Sem pacotes, a seção fica escondida.
      </p>
      <datalist id="lista-servicos">{cfg.servicos.map((s) => <option key={s.nome} value={s.nome} />)}</datalist>
      <Field title="Título da seção" value={pk.titulo} onChange={(v) => set({ ...cfg, pacotes: { ...pk, titulo: v } })} />
      <Field title="Texto pequeno acima do título" value={pk.subtitulo} onChange={(v) => set({ ...cfg, pacotes: { ...pk, subtitulo: v } })} />

      {pk.itens.map((p, i) => (
        <div key={i} className="border border-line p-3 flex flex-col gap-3 bg-ink/40">
          <p className="font-cond italic uppercase tracking-wider text-white">Pacote {i + 1}</p>
          <Field title="Nome do pacote" value={p.nome} onChange={(v) => upPk(i, { nome: v })} placeholder="ex.: Fez o corte? Leve mais" />
          <label className="block">
            <span className={label}>Serviço principal (fazendo esse…)</span>
            <input list="lista-servicos" value={p.base} onChange={(e) => upPk(i, { base: e.target.value })} className={input} placeholder="ex.: Corte Degradê / Social" />
          </label>

          <div>
            <span className={label}>…estes saem mais baratos</span>
            <div className="flex flex-col gap-2">
              {p.itens.map((it, k) => {
                const upIt = (patch: Partial<PacoteItem>) => upPk(i, { itens: p.itens.map((x, j) => (j === k ? { ...x, ...patch } : x)) });
                return (
                  <div key={k} className="border border-line p-2 flex flex-col gap-2">
                    <input
                      list="lista-servicos"
                      value={it.nome}
                      onChange={(e) => {
                        const nome = e.target.value;
                        const normal = priceOf(nome);
                        upIt(normal && !it.precoDe ? { nome, precoDe: normal } : { nome });
                      }}
                      className={input}
                      placeholder="Serviço (ex.: Barba Tradicional)"
                    />
                    <div className="grid grid-cols-[1fr_1fr_auto] gap-2 items-center">
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-silver-dark text-xs">De R$</span>
                        <input value={it.precoDe} inputMode="decimal" onChange={(e) => upIt({ precoDe: e.target.value })} className={`${input} pl-14`} placeholder="30" />
                      </div>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-silver-dark text-xs">Por R$</span>
                        <input value={it.preco} inputMode="decimal" onChange={(e) => upIt({ preco: e.target.value })} className={`${input} pl-14`} placeholder="20" />
                      </div>
                      <button type="button" className={`${small} !text-red-400/80 !border-red-500/30`} onClick={() => upPk(i, { itens: p.itens.filter((_, j) => j !== k) })} aria-label="Remover serviço">✕</button>
                    </div>
                  </div>
                );
              })}
              <button type="button" onClick={() => upPk(i, { itens: [...p.itens, { nome: "", preco: "", precoDe: "" }] })} className="border border-dashed border-line hover:border-silver text-silver-dark hover:text-white py-2 text-sm font-cond italic uppercase">
                + Serviço com desconto
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Field title="Preço do combo (opcional)" value={p.preco} onChange={(v) => upPk(i, { preco: v })} placeholder="ex.: 50" />
            <Field title="Combo “de” (opcional)" value={p.precoDe} onChange={(v) => upPk(i, { precoDe: v })} placeholder="ex.: 60" />
          </div>
          <Field title="Descrição curta (opcional)" value={p.descricao} onChange={(v) => upPk(i, { descricao: v })} />
          <PhotoField title="Foto (opcional)" value={p.foto || ""} fallback="" onChange={(v) => upPk(i, { foto: v })} />
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-2 text-sm text-silver mr-auto">
              <input type="checkbox" checked={p.destaque} onChange={(e) => upPk(i, { destaque: e.target.checked })} className="w-4 h-4 accent-white" />
              Destacar (“Mais pedido”)
            </label>
            <button type="button" className={small} disabled={i === 0} onClick={() => setItens(move(pk.itens, i, -1))} aria-label="Subir">↑</button>
            <button type="button" className={small} disabled={i === pk.itens.length - 1} onClick={() => setItens(move(pk.itens, i, 1))} aria-label="Descer">↓</button>
            <button type="button" className={small} onClick={() => setItens([...pk.itens.slice(0, i + 1), { ...p, nome: p.nome ? `${p.nome} (cópia)` : "", itens: p.itens.map((x) => ({ ...x })) }, ...pk.itens.slice(i + 1)])}>Duplicar</button>
            <button type="button" className={`${small} !text-red-400/80 !border-red-500/30`} onClick={() => confirm(`Remover "${p.nome || "pacote"}"?`) && setItens(pk.itens.filter((_, k) => k !== i))}>Remover</button>
          </div>
        </div>
      ))}

      <button type="button" onClick={() => setItens([...pk.itens, empty])} className="border-2 border-dashed border-line hover:border-silver text-silver-dark hover:text-white py-4 font-cond italic font-bold uppercase">
        + Criar novo pacote
      </button>
    </div>
  );
}

/** Editor de tudo que aparece no site. Salva um JSON no Storage do Supabase. */
export function SiteEditor({ initial }: { initial: SiteConfig }) {
  const [cfg, setCfg] = useState<SiteConfig | null>(initial);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<"" | "ok" | "erro">("");
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (dirty) e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  if (!cfg) {
    return <div className="py-16 flex justify-center"><div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin" /></div>;
  }

  function set(next: SiteConfig) { setCfg(normalizeLayout(next)); setDirty(true); setStatus(""); }
  const contato = (k: keyof SiteConfig["contato"], v: string) => set({ ...cfg!, contato: { ...cfg!.contato, [k]: v } });
  const texto = (k: keyof SiteConfig["textos"], v: string) => set({ ...cfg!, textos: { ...cfg!.textos, [k]: v } });

  async function save() {
    setSaving(true);
    setStatus("");
    try {
      await api("/api/admin/data?kind=config", { method: "PUT", json: { data: cfg } });
    } catch (err) {
      setSaving(false);
      setStatus("erro");
      alert((err as Error).message);
      return;
    }
    setSaving(false);
    setDirty(false);
    setStatus("ok");
  }

  return (
    <div className="flex flex-col gap-3 pb-28">
      <p className="text-sm text-silver-dark mb-2">
        Edite e toque em <b className="text-white">Salvar no site</b>. As mudanças aparecem no site em até 1 minuto.
      </p>

      <Block title="Serviços e preços" open>
        {cfg.servicos.map((s, i) => (
          <div key={i} className="border border-line p-3 flex flex-col gap-2">
            <div className="grid grid-cols-[1fr_110px] gap-2">
              <input value={s.nome} onChange={(e) => set({ ...cfg, servicos: cfg.servicos.map((x, k) => (k === i ? { ...x, nome: e.target.value } : x)) })} className={input} placeholder="Nome do serviço" />
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-silver-dark text-sm">R$</span>
                <input value={s.preco} inputMode="decimal" onChange={(e) => set({ ...cfg, servicos: cfg.servicos.map((x, k) => (k === i ? { ...x, preco: e.target.value } : x)) })} className={`${input} pl-10`} placeholder="0" />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-2 text-sm text-silver mr-auto">
                <input type="checkbox" checked={!!s.destaque} onChange={(e) => set({ ...cfg, servicos: cfg.servicos.map((x, k) => (k === i ? { ...x, destaque: e.target.checked } : x)) })} className="w-4 h-4 accent-white" />
                Destacar
              </label>
              <button type="button" className={small} disabled={i === 0} onClick={() => set({ ...cfg, servicos: move(cfg.servicos, i, -1) })} aria-label="Subir">↑</button>
              <button type="button" className={small} disabled={i === cfg.servicos.length - 1} onClick={() => set({ ...cfg, servicos: move(cfg.servicos, i, 1) })} aria-label="Descer">↓</button>
              <button type="button" className={`${small} !text-red-400/80 !border-red-500/30`} onClick={() => confirm(`Remover "${s.nome}"?`) && set({ ...cfg, servicos: cfg.servicos.filter((_, k) => k !== i) })}>Remover</button>
            </div>
          </div>
        ))}
        <button type="button" onClick={() => set({ ...cfg, servicos: [...cfg.servicos, { nome: "", preco: "" }] })} className="border-2 border-dashed border-line hover:border-silver text-silver-dark hover:text-white py-3 font-cond italic font-bold uppercase">
          + Adicionar serviço
        </button>
        <Field title="Título da seção" value={cfg.textos.servicosTitulo} onChange={(v) => texto("servicosTitulo", v)} />
        <Field title="Texto abaixo da lista" value={cfg.textos.servicosRodape} onChange={(v) => texto("servicosRodape", v)} />
      </Block>

      <Block title="Pacotes">
        <PackagesEditor cfg={cfg} set={set} />
      </Block>

      <Block title="Horários">
        {cfg.horarios.map((h, i) => (
          <div key={i} className="grid grid-cols-[110px_1fr_auto] gap-2 items-center">
            <input value={h.dia} onChange={(e) => set({ ...cfg, horarios: cfg.horarios.map((x, k) => (k === i ? { ...x, dia: e.target.value } : x)) })} className={input} />
            <input value={h.fechado ? "" : h.horario} disabled={h.fechado} onChange={(e) => set({ ...cfg, horarios: cfg.horarios.map((x, k) => (k === i ? { ...x, horario: e.target.value } : x)) })} className={`${input} disabled:opacity-40`} placeholder={h.fechado ? "Fechado" : "09h — 20h"} />
            <label className="flex items-center gap-2 text-sm text-silver">
              <input type="checkbox" checked={!!h.fechado} onChange={(e) => set({ ...cfg, horarios: cfg.horarios.map((x, k) => (k === i ? { ...x, fechado: e.target.checked } : x)) })} className="w-4 h-4 accent-white" />
              Fechado
            </label>
          </div>
        ))}
      </Block>

      <Block title="Contato e endereço">
        <Field title="WhatsApp (com 55 e DDD)" value={cfg.contato.whatsapp} onChange={(v) => contato("whatsapp", v)} placeholder="5515997125871" hint="Só números. Ex.: 5515997125871" />
        <Field title="Mensagem automática do WhatsApp" value={cfg.contato.mensagemWhatsapp} onChange={(v) => contato("mensagemWhatsapp", v)} />
        <Field
          title="Link do app de agendamento (opcional)"
          value={cfg.contato.agendamentoUrl}
          onChange={(v) => contato("agendamentoUrl", v)}
          placeholder="ex.: https://link-do-seu-app.com/theus"
          hint="Se preencher, todos os botões “Agendar” do site abrem o aplicativo. Deixe vazio para continuar agendando pelo WhatsApp."
        />
        <Field title="Instagram (sem @)" value={cfg.contato.instagram} onChange={(v) => contato("instagram", v)} />
        <Field title="Rua e número" value={cfg.contato.rua} onChange={(v) => contato("rua", v)} />
        <div className="grid grid-cols-2 gap-2">
          <Field title="Bairro" value={cfg.contato.bairro} onChange={(v) => contato("bairro", v)} />
          <Field title="CEP" value={cfg.contato.cep} onChange={(v) => contato("cep", v)} />
          <Field title="Cidade" value={cfg.contato.cidade} onChange={(v) => contato("cidade", v)} />
          <Field title="Estado" value={cfg.contato.uf} onChange={(v) => contato("uf", v)} />
        </div>
        <Field title="Link do Google Maps" value={cfg.contato.mapsUrl} onChange={(v) => contato("mapsUrl", v)} />
        <Field title="Formas de pagamento" value={cfg.contato.pagamento} onChange={(v) => contato("pagamento", v)} />
      </Block>

      <Block title="Textos da capa">
        <Field title="Linha de serviços" value={cfg.textos.heroTags} onChange={(v) => texto("heroTags", v)} />
        <Field title="Subtítulo" value={cfg.textos.heroSub} onChange={(v) => texto("heroSub", v)} />
        <Field title="Frase de destaque" value={cfg.textos.heroFrase} onChange={(v) => texto("heroFrase", v)} />
        <div>
          <span className={label}>Números da capa</span>
          <StatsEditor stats={cfg.textos.heroStats} onChange={(s) => set({ ...cfg, textos: { ...cfg.textos, heroStats: s } })} />
        </div>
      </Block>

      <Block title="Sobre a barbearia">
        <Field title="Título" value={cfg.textos.sobreTitulo} onChange={(v) => texto("sobreTitulo", v)} />
        <Field title="Texto principal" area value={cfg.textos.sobreTexto1} onChange={(v) => texto("sobreTexto1", v)} />
        <Field title="Texto complementar" area value={cfg.textos.sobreTexto2} onChange={(v) => texto("sobreTexto2", v)} />
        <div>
          <span className={label}>Números</span>
          <StatsEditor stats={cfg.textos.sobreStats} onChange={(s) => set({ ...cfg, textos: { ...cfg.textos, sobreStats: s } })} />
        </div>
      </Block>

      <Block title="Avaliações">
        <Field title="Título da seção" value={cfg.textos.avaliacoesTitulo} onChange={(v) => texto("avaliacoesTitulo", v)} />
        {cfg.avaliacoes.map((a, i) => (
          <div key={i} className="border border-line p-3 flex flex-col gap-2">
            <input value={a.nome} onChange={(e) => set({ ...cfg, avaliacoes: cfg.avaliacoes.map((x, k) => (k === i ? { ...x, nome: e.target.value } : x)) })} className={input} placeholder="Nome do cliente" />
            <textarea value={a.texto} rows={2} onChange={(e) => set({ ...cfg, avaliacoes: cfg.avaliacoes.map((x, k) => (k === i ? { ...x, texto: e.target.value } : x)) })} className={`${input} resize-y`} placeholder="O que o cliente disse" />
            <div className="flex gap-2 justify-end">
              <button type="button" className={small} disabled={i === 0} onClick={() => set({ ...cfg, avaliacoes: move(cfg.avaliacoes, i, -1) })}>↑</button>
              <button type="button" className={small} disabled={i === cfg.avaliacoes.length - 1} onClick={() => set({ ...cfg, avaliacoes: move(cfg.avaliacoes, i, 1) })}>↓</button>
              <button type="button" className={`${small} !text-red-400/80 !border-red-500/30`} onClick={() => set({ ...cfg, avaliacoes: cfg.avaliacoes.filter((_, k) => k !== i) })}>Remover</button>
            </div>
          </div>
        ))}
        <button type="button" onClick={() => set({ ...cfg, avaliacoes: [...cfg.avaliacoes, { nome: "", texto: "" }] })} className="border-2 border-dashed border-line hover:border-silver text-silver-dark hover:text-white py-3 font-cond italic font-bold uppercase">
          + Adicionar avaliação
        </button>
      </Block>

      <Block title="Perguntas frequentes (ajudam no Google)">
        <p className="text-sm text-silver-dark">
          O Google e a IA dele usam estas respostas quando alguém pesquisa “barbearia em Buri”. Escreva como você responderia a um cliente.
          Pode usar <b className="text-white">{"{whatsapp}"}</b>, <b className="text-white">{"{endereco}"}</b>, <b className="text-white">{"{horarios}"}</b> e <b className="text-white">{"{precos}"}</b>: o site troca pelos dados atuais.
        </p>
        <Field title="Título da seção" value={cfg.faq.titulo} onChange={(v) => set({ ...cfg, faq: { ...cfg.faq, titulo: v } })} />
        {cfg.faq.itens.map((f, i) => {
          const up = (patch: Partial<{ pergunta: string; resposta: string }>) => set({ ...cfg, faq: { ...cfg.faq, itens: cfg.faq.itens.map((x, k) => (k === i ? { ...x, ...patch } : x)) } });
          return (
            <div key={i} className="border border-line p-3 flex flex-col gap-2">
              <input value={f.pergunta} onChange={(e) => up({ pergunta: e.target.value })} className={input} placeholder="Pergunta" />
              <textarea value={f.resposta} rows={4} onChange={(e) => up({ resposta: e.target.value })} className={`${input} resize-y`} placeholder="Resposta" />
              <div className="flex gap-2 justify-end">
                <button type="button" className={small} disabled={i === 0} onClick={() => set({ ...cfg, faq: { ...cfg.faq, itens: move(cfg.faq.itens, i, -1) } })}>↑</button>
                <button type="button" className={small} disabled={i === cfg.faq.itens.length - 1} onClick={() => set({ ...cfg, faq: { ...cfg.faq, itens: move(cfg.faq.itens, i, 1) } })}>↓</button>
                <button type="button" className={`${small} !text-red-400/80 !border-red-500/30`} onClick={() => set({ ...cfg, faq: { ...cfg.faq, itens: cfg.faq.itens.filter((_, k) => k !== i) } })}>Remover</button>
              </div>
            </div>
          );
        })}
        <button type="button" onClick={() => set({ ...cfg, faq: { ...cfg.faq, itens: [...cfg.faq.itens, { pergunta: "", resposta: "" }] } })} className="border-2 border-dashed border-line hover:border-silver text-silver-dark hover:text-white py-3 font-cond italic font-bold uppercase">
          + Adicionar pergunta
        </button>
      </Block>

      <Block title="Google (título e descrição)">
        <p className="text-sm text-silver-dark">É o que aparece no resultado do Google. Título com até ~60 letras e descrição com até ~155.</p>
        <Field title={`Título no Google (${cfg.seo.titulo.length} letras)`} value={cfg.seo.titulo} onChange={(v) => set({ ...cfg, seo: { ...cfg.seo, titulo: v } })} />
        <Field title={`Descrição no Google (${cfg.seo.descricao.length} letras)`} area value={cfg.seo.descricao} onChange={(v) => set({ ...cfg, seo: { ...cfg.seo, descricao: v } })} />
        <Field title="Cidades atendidas (separadas por vírgula)" value={cfg.seo.cidades} onChange={(v) => set({ ...cfg, seo: { ...cfg.seo, cidades: v } })} />
      </Block>

      <Block title="Outros textos">
        <Field title="Título dos últimos cortes" value={cfg.textos.cortesTitulo} onChange={(v) => texto("cortesTitulo", v)} />
        <Field title="Palavras da faixa (separadas por vírgula)" area value={cfg.textos.faixaPalavras} onChange={(v) => texto("faixaPalavras", v)} />
        <Field title="Título da localização" value={cfg.textos.localTitulo} onChange={(v) => texto("localTitulo", v)} />
        <Field title="Chamada final" value={cfg.textos.ctaTitulo} onChange={(v) => texto("ctaTitulo", v)} />
        <Field title="Texto da chamada final" area value={cfg.textos.ctaTexto} onChange={(v) => texto("ctaTexto", v)} />
        <Field title="Texto do rodapé" area value={cfg.textos.rodapeTexto} onChange={(v) => texto("rodapeTexto", v)} />
        <Field title="Legenda da foto dos serviços" value={cfg.textos.servicosFotoLegenda} onChange={(v) => texto("servicosFotoLegenda", v)} />
        <Field title="Título da foto dos serviços" value={cfg.textos.servicosFotoTitulo} onChange={(v) => texto("servicosFotoTitulo", v)} />
      </Block>

      <Block title="Capa do site (topo)">
        <div className="grid grid-cols-2 gap-2">
          {([["foto", "Foto"], ["video", "Vídeo"]] as const).map(([v, l]) => (
            <button
              key={v}
              type="button"
              onClick={() => set({ ...cfg, capa: { ...cfg.capa, tipo: v } })}
              className={cfg.capa.tipo === v ? "btn-chrome !py-3" : "btn-ghost !py-3"}
            >
              {l}
            </button>
          ))}
        </div>
        {cfg.capa.tipo === "foto" ? (
          <PhotoField title="Foto da capa (de preferência em pé, como foto de celular)" value={cfg.capa.foto} fallback={DEFAULT_CONFIG.capa.foto} onChange={(v) => set({ ...cfg, capa: { ...cfg.capa, foto: v } })} />
        ) : (
          <p className="text-sm text-silver-dark">A capa usa os vídeos “Capa (computador)” e “Capa (celular)” do bloco Vídeos.</p>
        )}
      </Block>

      <Block title="Seções da página (ordem e criar novas)" open>
        <SectionsEditor cfg={cfg} set={set} />
      </Block>

      <Block title="Galeria de fotos da barbearia">
        <Field title="Título da galeria" value={cfg.galeria.titulo} onChange={(v) => set({ ...cfg, galeria: { ...cfg.galeria, titulo: v } })} />
        <Field title="Texto pequeno acima do título" value={cfg.galeria.subtitulo} onChange={(v) => set({ ...cfg, galeria: { ...cfg.galeria, subtitulo: v } })} />
        <PhotosEditor photos={cfg.galeria.fotos} onChange={(f) => set({ ...cfg, galeria: { ...cfg.galeria, fotos: f } })} />
        {!cfg.layout.find((l) => l.id === "galeria")?.visivel && (
          <p className="text-xs text-gold">A galeria está escondida. Ligue em “Seções da página” para ela aparecer no site.</p>
        )}
      </Block>

      <Block title="Fotos das seções">
        <PhotoField title="Foto ao lado dos serviços" value={cfg.fotos.servicos} fallback={DEFAULT_CONFIG.fotos.servicos} onChange={(v) => set({ ...cfg, fotos: { ...cfg.fotos, servicos: v } })} />
        <PhotoField title="Foto da loja (Onde estamos)" value={cfg.fotos.loja} fallback={DEFAULT_CONFIG.fotos.loja} onChange={(v) => set({ ...cfg, fotos: { ...cfg.fotos, loja: v } })} />
        <label className="flex items-center gap-3 text-white">
          <input type="checkbox" checked={cfg.secoes.mapa} onChange={(e) => set({ ...cfg, secoes: { ...cfg.secoes, mapa: e.target.checked } })} className="w-5 h-5 accent-white" />
          Mostrar o mapa em “Onde estamos”
        </label>
      </Block>

      <Block title="Vídeos">
        <p className="text-sm text-silver-dark">Use vídeos <b className="text-white">MP4</b> curtos (até 10 segundos), sem áudio e com menos de 20 MB. Vídeos <b className="text-white">.MOV do iPhone</b> podem não tocar em celulares Android e deixam o site lento: no iPhone, vá em Ajustes → Câmera → Formatos → “Mais compatível” antes de gravar.</p>
        {VIDEO_SLOTS.map(([k, l]) => (
          <VideoField key={k} title={l} value={cfg.videos[k]} fallback={DEFAULT_CONFIG.videos[k]} onChange={(v) => set({ ...cfg, videos: { ...cfg.videos, [k]: v } })} />
        ))}
      </Block>

      <div className="fixed bottom-0 inset-x-0 z-20 bg-ink/95 backdrop-blur border-t border-line p-3">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <p className="text-xs text-silver-dark flex-1">
            {status === "ok" ? "✓ Salvo! O site já foi atualizado." : status === "erro" ? "Erro ao salvar. Tente de novo." : dirty ? "Há mudanças não salvas." : "Tudo salvo."}
          </p>
          <button onClick={save} disabled={saving || !dirty} className="btn-chrome disabled:opacity-40">
            {saving ? "Salvando..." : "Salvar no site"}
          </button>
        </div>
      </div>
    </div>
  );
}
