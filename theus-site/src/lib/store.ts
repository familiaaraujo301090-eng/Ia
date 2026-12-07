import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { del, list, put } from "@vercel/blob";

// Armazenamento do site.
// Na Vercel usa o Vercel Blob (variável BLOB_READ_WRITE_TOKEN, criada ao conectar o Blob ao projeto).
// No computador (sem a variável) usa a pasta .data, só para testes.

/** Chave do Vercel Blob: o nome padrão é BLOB_READ_WRITE_TOKEN, mas a Vercel pode criar com outro prefixo. */
export function blobToken(): string | undefined {
  if (process.env.BLOB_READ_WRITE_TOKEN) return process.env.BLOB_READ_WRITE_TOKEN;
  for (const [k, v] of Object.entries(process.env)) {
    if (v && k.endsWith("READ_WRITE_TOKEN") && v.startsWith("vercel_blob_rw_")) return v;
  }
  return undefined;
}

export const storageMode = (): "blob" | "local" => (blobToken() ? "blob" : "local");

const LOCAL_DIR = path.join(process.cwd(), ".data");

export type DataName = "config" | "haircuts" | "promotions" | "users";

/** Lê o JSON mais recente salvo com esse nome. */
export async function readJSON<T>(name: DataName): Promise<T | null> {
  try {
    if (storageMode() === "local") {
      const raw = await fs.readFile(path.join(LOCAL_DIR, `${name}.json`), "utf8");
      return JSON.parse(raw) as T;
    }
    const { blobs } = await list({ prefix: `data/${name}-`, limit: 50, token: blobToken() });
    if (!blobs.length) return null;
    const latest = blobs.sort((a, b) => +new Date(b.uploadedAt) - +new Date(a.uploadedAt))[0];
    // Cada versão tem um endereço único que nunca muda, então pode ficar em cache.
    const res = await fetch(latest.url, { cache: "force-cache" });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

/** Salva uma nova versão do JSON e apaga as versões antigas (guarda as 3 últimas). */
export async function writeJSON(name: DataName, data: unknown) {
  const body = JSON.stringify(data, null, 2);
  if (storageMode() === "local") {
    await fs.mkdir(LOCAL_DIR, { recursive: true });
    await fs.writeFile(path.join(LOCAL_DIR, `${name}.json`), body);
    return;
  }
  await put(`data/${name}-${Date.now()}.json`, body, {
    access: "public",
    addRandomSuffix: true,
    contentType: "application/json",
    cacheControlMaxAge: 60,
    token: blobToken(),
  });
  const { blobs } = await list({ prefix: `data/${name}-`, limit: 50, token: blobToken() });
  const old = blobs.sort((a, b) => +new Date(b.uploadedAt) - +new Date(a.uploadedAt)).slice(3);
  if (old.length) await del(old.map((b) => b.url), { token: blobToken() }).catch(() => {});
}

/** Salva um arquivo enviado pelo admin no modo local (testes). */
export async function saveLocalFile(name: string, data: ArrayBuffer) {
  const dir = path.join(LOCAL_DIR, "uploads");
  await fs.mkdir(dir, { recursive: true });
  const safe = `${Date.now()}-${name.replace(/[^\w.-]+/g, "_")}`;
  await fs.writeFile(path.join(dir, safe), Buffer.from(data));
  return `/api/file/${safe}`;
}

export async function readLocalFile(name: string) {
  return fs.readFile(path.join(LOCAL_DIR, "uploads", path.basename(name)));
}

/** Apaga arquivos que não são mais usados (só os enviados pelo admin). */
export async function deleteFiles(urls: string[]) {
  const blobUrls = urls.filter((u) => /\.blob\.vercel-storage\.com\//.test(u));
  if (storageMode() === "blob" && blobUrls.length) await del(blobUrls, { token: blobToken() }).catch(() => {});
}
