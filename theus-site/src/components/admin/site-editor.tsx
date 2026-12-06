"use client";

import { useEffect, useRef, useState } from "react";
import { BUCKET, supabase, SUPABASE_URL } from "@/lib/supabase";
import { CONFIG_PATH, DEFAULT_CONFIG, mergeConfig, type SiteConfig, type Stat } from "@/lib/config";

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

function PhotoField({ title, value, onChange }: { title: string; value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    const ext = file.name.split(".").pop() ?? "jpg";
    const path = `site-${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type, upsert: true });
    setBusy(false);
    if (error) return alert("Erro ao enviar foto: " + error.message);
    onChange(supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl);
  }
  return (
    <div>
      <span className={label}>{title}</span>
      <div className="flex gap-3 items-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={value} alt="" className="w-24 h-24 object-cover bg-steel border border-line" />
        <div className="flex flex-col gap-2">
          <button type="button" onClick={() => ref.current?.click()} disabled={busy} className={small}>
            {busy ? "Enviando..." : "Trocar foto"}
          </button>
          {!value.startsWith("/img/") && (
            <button type="button" onClick={() => onChange(title.includes("loja") ? DEFAULT_CONFIG.fotos.loja : DEFAULT_CONFIG.fotos.servicos)} className={small}>
              Voltar à original
            </button>
          )}
        </div>
      </div>
      <input ref={ref} type="file" accept="image/*" className="hidden" onChange={pick} />
    </div>
  );
}

/** Editor de tudo que aparece no site. Salva um JSON no Storage do Supabase. */
export function SiteEditor() {
  const [cfg, setCfg] = useState<SiteConfig | null>(null);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<"" | "ok" | "erro">("");
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    fetch(`${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${CONFIG_PATH}?t=${Date.now()}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => setCfg(mergeConfig(j)))
      .catch(() => setCfg(mergeConfig(null)));
  }, []);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (dirty) e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  if (!cfg) {
    return <div className="py-16 flex justify-center"><div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin" /></div>;
  }

  function set(next: SiteConfig) { setCfg(next); setDirty(true); setStatus(""); }
  const contato = (k: keyof SiteConfig["contato"], v: string) => set({ ...cfg!, contato: { ...cfg!.contato, [k]: v } });
  const texto = (k: keyof SiteConfig["textos"], v: string) => set({ ...cfg!, textos: { ...cfg!.textos, [k]: v } });

  async function save() {
    setSaving(true);
    setStatus("");
    const body = new Blob([JSON.stringify(cfg, null, 2)], { type: "application/json" });
    const opts = { contentType: "application/json", cacheControl: "30", upsert: true };
    let { error } = await supabase.storage.from(BUCKET).upload(CONFIG_PATH, body, opts);
    if (error) {
      // Se o Storage não deixar sobrescrever, apaga e envia de novo.
      await supabase.storage.from(BUCKET).remove([CONFIG_PATH]);
      ({ error } = await supabase.storage.from(BUCKET).upload(CONFIG_PATH, body, { ...opts, upsert: false }));
    }
    if (error) {
      setSaving(false);
      setStatus("erro");
      alert("Não foi possível salvar: " + error.message);
      return;
    }
    const { data } = await supabase.auth.getSession();
    await fetch("/api/revalidate", { method: "POST", headers: { Authorization: `Bearer ${data.session?.access_token ?? ""}` } }).catch(() => {});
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

      <Block title="Fotos">
        <PhotoField title="Foto ao lado dos serviços" value={cfg.fotos.servicos} onChange={(v) => set({ ...cfg, fotos: { ...cfg.fotos, servicos: v } })} />
        <PhotoField title="Foto da loja (Onde estamos)" value={cfg.fotos.loja} onChange={(v) => set({ ...cfg, fotos: { ...cfg.fotos, loja: v } })} />
      </Block>

      <Block title="Mostrar no site">
        {([
          ["ultimosCortes", "Últimos cortes"],
          ["sobre", "Sobre a barbearia"],
          ["faixa", "Faixa das ferramentas"],
          ["avaliacoes", "Avaliações"],
          ["mapa", "Mapa"],
        ] as const).map(([k, l]) => (
          <label key={k} className="flex items-center gap-3 text-white">
            <input type="checkbox" checked={cfg.secoes[k]} onChange={(e) => set({ ...cfg, secoes: { ...cfg.secoes, [k]: e.target.checked } })} className="w-5 h-5 accent-white" />
            {l}
          </label>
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
