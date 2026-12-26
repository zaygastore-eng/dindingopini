"use client";

import React from "react";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/20 bg-[#0A0A0A]/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1380px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <a href="#arsip" className="flex items-baseline gap-3">
          <span className="font-editorial text-lg font-bold tracking-tight text-white sm:text-2xl">
            Dinding Opini Kastrat
          </span>
          <span className="hidden font-condensed text-xs tracking-[0.24em] text-neutral-400 uppercase sm:inline">
            INDONESIA 2026
          </span>
        </a>

        <nav aria-label="Navigasi utama" className="flex items-center gap-6">
          <a
            href="#arsip"
            className="border-b-2 border-white py-1 font-condensed text-xs font-medium tracking-[0.2em] text-white uppercase"
          >
            Arsip 2026
          </a>
          <a
            href="#dinding-opini"
            className="py-1 font-condensed text-xs tracking-[0.2em] text-neutral-400 uppercase transition-colors hover:text-white"
          >
            Dinding Opini
          </a>
        </nav>
      </div>
    </header>
  );
}
