import { NextResponse } from "next/server";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { currentAdmin } from "@/lib/auth";
import { blobToken, saveLocalFile, storageMode } from "@/lib/store";

export const dynamic = "force-dynamic";

const TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif", "image/heic", "image/heif", "video/mp4", "video/webm", "video/quicktime"];

export async function POST(req: Request) {
  // Modo local (testes): recebe o arquivo direto.
  if (storageMode() === "local") {
    if (!(await currentAdmin())) return NextResponse.json({ error: "Faça login de novo." }, { status: 401 });
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return NextResponse.json({ error: "Arquivo ausente." }, { status: 400 });
    return NextResponse.json({ url: await saveLocalFile(file.name, await file.arrayBuffer()) });
  }

  // Vercel Blob: o navegador envia direto para o Blob, com permissão gerada aqui.
  const body = (await req.json()) as HandleUploadBody;
  try {
    const result = await handleUpload({
      body,
      request: req,
      token: blobToken(),
      onBeforeGenerateToken: async () => {
        if (!(await currentAdmin())) throw new Error("Faça login de novo.");
        return {
          allowedContentTypes: TYPES,
          maximumSizeInBytes: 200 * 1024 * 1024,
          addRandomSuffix: true,
        };
      },
    });
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
