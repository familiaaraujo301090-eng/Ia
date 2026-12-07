"use client";

import { useEffect } from "react";
import Image from "next/image";

/** Foto em tela cheia, com setas para passar. */
export function PhotoLightbox({ photos, index, onIndex, onClose }: {
  photos: string[]; index: number; onIndex: (i: number) => void; onClose: () => void;
}) {
  useEffect(() => {
    document.body.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onIndex((index + 1) % photos.length);
      if (e.key === "ArrowLeft") onIndex((index - 1 + photos.length) % photos.length);
    };
    window.addEventListener("keydown", key);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", key); };
  }, [index, photos.length, onClose, onIndex]);

  return (
    <div className="fixed inset-0 z-[70] bg-black/95 flex items-center justify-center" onClick={onClose} role="dialog" aria-modal="true" aria-label="Foto ampliada">
      <div className="relative w-full h-full max-w-5xl max-h-[85vh] m-4" onClick={(e) => e.stopPropagation()}>
        <Image src={photos[index]} alt="" fill sizes="100vw" className="object-contain" priority />
      </div>
      <button onClick={onClose} aria-label="Fechar" className="absolute top-4 right-4 w-11 h-11 bg-white/10 text-white text-lg">✕</button>
      {photos.length > 1 && (
        <>
          <button onClick={(e) => { e.stopPropagation(); onIndex((index - 1 + photos.length) % photos.length); }} aria-label="Foto anterior" className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 bg-white/10 text-white text-2xl">‹</button>
          <button onClick={(e) => { e.stopPropagation(); onIndex((index + 1) % photos.length); }} aria-label="Próxima foto" className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 bg-white/10 text-white text-2xl">›</button>
          <p className="absolute bottom-5 left-1/2 -translate-x-1/2 text-xs text-silver-dark tracking-[0.2em]">{index + 1} / {photos.length}</p>
        </>
      )}
    </div>
  );
}

/** Grade de fotos que abre a foto grande ao tocar. */
export function PhotoGrid({ photos, onOpen }: { photos: string[]; onOpen: (i: number) => void }) {
  const cols = photos.length === 1 ? "grid-cols-1" : photos.length === 2 ? "grid-cols-2" : "grid-cols-2 md:grid-cols-3";
  return (
    <div className={`grid ${cols} gap-2 sm:gap-3`}>
      {photos.map((src, i) => (
        <button
          key={src + i}
          onClick={() => onOpen(i)}
          className={`group relative overflow-hidden bg-steel border border-line ${photos.length === 1 ? "aspect-[16/9]" : "aspect-square"} ${
            photos.length >= 5 && i === 0 ? "md:col-span-2 md:row-span-2 md:aspect-auto" : ""
          }`}
          aria-label={`Ampliar foto ${i + 1}`}
        >
          <Image src={src} alt="" fill sizes="(max-width: 768px) 50vw, 33vw" className="object-cover group-hover:scale-105 transition-transform duration-500" />
        </button>
      ))}
    </div>
  );
}
