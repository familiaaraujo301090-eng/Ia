import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Fotos e vídeos enviados pelo admin ficam no Vercel Blob.
    remotePatterns: [{ protocol: "https", hostname: "**.public.blob.vercel-storage.com" }],
  },
};

export default nextConfig;
