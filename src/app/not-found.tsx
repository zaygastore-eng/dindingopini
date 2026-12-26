import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { EditorialFooter } from "@/components/EditorialFooter";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-[#0A0A0A] text-white">
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center px-4 py-24">
        <div className="max-w-lg border border-white/20 bg-[#121212] p-8 text-center">
          <p className="font-condensed text-xs tracking-[0.28em] text-neutral-400 uppercase">
            ARSIP 404 • DOKUMEN TIDAK DITEMUKAN
          </p>
          <h1 className="mt-4 font-editorial text-3xl font-bold text-white">
            Halaman Tidak Tersedia
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-neutral-400">
            Kembali ke halaman utama untuk menjelajahi linimasa interaktif
            Indonesia 2026 dan Dinding Opini Kastrat.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 bg-white px-5 py-3 font-condensed text-xs font-semibold tracking-[0.2em] text-black uppercase transition-colors hover:bg-neutral-200"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Halaman Utama</span>
          </Link>
        </div>
      </main>
      <EditorialFooter />
    </div>
  );
}
