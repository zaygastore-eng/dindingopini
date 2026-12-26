"use client";

import React, { useState } from "react";
import { ExternalLink, Camera } from "lucide-react";
import type { DocumentaryPhoto } from "@/types/documentary";

interface DocumentaryImageFrameProps {
  photo: DocumentaryPhoto;
  alt: string;
  aspectClass?: string;
  showAttributionBar?: boolean;
  className?: string;
}

export function DocumentaryImageFrame({
  photo,
  alt,
  aspectClass = "aspect-[16/9]",
  showAttributionBar = true,
  className = "",
}: DocumentaryImageFrameProps) {
  const [hasError, setHasError] = useState(false);
  const showPlaceholder = !photo.imageUrl || hasError;

  return (
    <figure className={`w-full ${className}`}>
      <div
        className={`relative w-full overflow-hidden border border-white/15 bg-[#121212] ${aspectClass}`}
      >
        {!showPlaceholder && photo.imageUrl ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo.imageUrl}
              alt={alt}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setHasError(true)}
              className="photo-bw h-full w-full object-cover object-center"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
            <span className="absolute top-3 left-3 border border-white/25 bg-black/80 px-2.5 py-1 font-condensed text-[10px] tracking-[0.18em] text-white uppercase">
              {photo.mediaStatus === "event-2026-open"
                ? "DOKUMENTASI 2026"
                : `ARSIP KONTEKSTUAL (${photo.date})`}
            </span>
          </>
        ) : (
          <div className="plate-crosshair relative flex h-full w-full flex-col items-center justify-center bg-[#101010] p-6 text-center">
            <span className="pointer-events-none absolute top-3 left-3 h-4 w-4 border-t border-l border-white/40" />
            <span className="pointer-events-none absolute top-3 right-3 h-4 w-4 border-t border-r border-white/40" />
            <span className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 border-b border-l border-white/40" />
            <span className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 border-b border-r border-white/40" />

            <div className="mb-3 inline-flex items-center gap-2 border border-white/30 bg-black px-3 py-1 font-condensed text-[10px] tracking-[0.22em] text-white uppercase">
              <Camera className="h-3.5 w-3.5" />
              <span>{photo.catalogCode}</span>
            </div>
            <p className="font-condensed text-sm tracking-[0.24em] text-white uppercase">
              DOCUMENTARY IMAGE REQUIRED
            </p>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-neutral-400">
              {photo.transparencyNote}
            </p>
            <a
              href={photo.originalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 border border-white bg-white px-3.5 py-1.5 font-condensed text-[11px] font-medium tracking-[0.16em] text-black uppercase transition-colors hover:bg-neutral-200"
            >
              <span>Sumber Liputan Asli ({photo.source})</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        )}
      </div>

      {showAttributionBar && (
        <figcaption className="border-x border-b border-white/15 bg-[#0D0D0D] px-4 py-3 text-xs text-neutral-400">
          <p className="leading-relaxed text-neutral-200">{photo.caption}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-white/10 pt-2 text-[11px]">
            <span>
              <strong className="text-white">Sumber:</strong> {photo.source}
            </span>
            <span>
              <strong className="text-white">Kredit:</strong> {photo.photographer}
            </span>
            <span>
              <strong className="text-white">Tanggal:</strong> {photo.date}
            </span>
            <span>
              <strong className="text-white">Lisensi:</strong> {photo.license}
            </span>
            <a
              href={photo.originalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-white underline underline-offset-4 hover:text-neutral-300"
            >
              <span>Tautan Asal</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </figcaption>
      )}
    </figure>
  );
}
