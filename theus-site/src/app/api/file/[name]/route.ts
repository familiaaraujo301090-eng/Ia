import { readLocalFile, storageMode } from "@/lib/store";

const MIME: Record<string, string> = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", mp4: "video/mp4", webm: "video/webm", mov: "video/quicktime" };

/** Só no modo local (testes): entrega os arquivos enviados pelo admin. */
export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  if (storageMode() !== "local") return new Response("Not found", { status: 404 });
  const { name } = await params;
  try {
    const data = await readLocalFile(name);
    return new Response(new Uint8Array(data), { headers: { "Content-Type": MIME[name.split(".").pop()?.toLowerCase() ?? ""] ?? "application/octet-stream" } });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
