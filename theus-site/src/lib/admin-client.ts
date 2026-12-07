"use client";

import { upload } from "@vercel/blob/client";

export type StorageMode = "blob" | "local";
let mode: StorageMode = "blob";
export const setStorageMode = (m: StorageMode) => { mode = m; };

/** Chama uma rota do painel e devolve o JSON (lança erro com a mensagem do servidor). */
export async function api<T = { ok: boolean }>(url: string, init?: RequestInit & { json?: unknown }): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: init?.json !== undefined ? { "Content-Type": "application/json" } : init?.headers,
    body: init?.json !== undefined ? JSON.stringify(init.json) : init?.body,
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error || `Erro ${res.status}`);
  return data as T;
}

/** Envia uma foto ou vídeo e devolve o endereço público. */
export async function uploadFile(file: File, folder: string): Promise<string> {
  const clean = file.name.toLowerCase().replace(/[^\w.-]+/g, "-");
  if (mode === "local") {
    const fd = new FormData();
    fd.append("file", file);
    const r = await api<{ url: string }>("/api/admin/upload", { method: "POST", body: fd });
    return r.url;
  }
  const blob = await upload(`${folder}/${clean}`, file, {
    access: "public",
    handleUploadUrl: "/api/admin/upload",
    multipart: file.size > 8 * 1024 * 1024,
    contentType: file.type || undefined,
  });
  return blob.url;
}
