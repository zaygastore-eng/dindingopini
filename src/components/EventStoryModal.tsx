"use client";

import React, { useEffect, useRef, useState } from "react";
import { X, ArrowLeft, ArrowRight, ExternalLink, Camera } from "lucide-react";
import type { DocumentaryEvent } from "@/types/documentary";

interface EventStoryModalProps {
  event: DocumentaryEvent | null;
  prevEvent: DocumentaryEvent | null;
  nextEvent: DocumentaryEvent | null;
  onClose: () => void;
  onSelectEvent: (index: number) => void;
}

export function EventStoryModal({
  event,
  prevEvent,
  nextEvent,
  onClose,
  onSelectEvent,
}: EventStoryModalProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [event?.id]);

  useEffect(() => {
    if (!event) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [event, onClose]);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [event?.id]);

  if (!event) return null;

  const editionNo = String(event.monthIndex).padStart(2, "0");
  const showPhoto = Boolean(event.photo.imageUrl) && !imgError;

  return (
    <div
      className="fixed inset-0 z-50 flex items-stretch justify-center bg-[#F4F1EA] p-0 sm:items-center sm:bg-black/85 sm:p-4 sm:backdrop-blur-sm md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="newspaper-headline"
    >
      {/* Desktop Backdrop */}
      <div
        className="hidden sm:fixed sm:inset-0 sm:block"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Mobile: 100% Full-Screen Edge-to-Edge Newspaper Reader | Desktop: Centered Broadsheet Sheet */}
      <div className="relative z-10 flex h-[100dvh] w-full flex-col bg-[#F4F1EA] text-[#111111] sm:h-auto sm:max-h-[94vh] sm:max-w-[1080px] sm:border-2 sm:border-[#111111] sm:shadow-[0_25px_70px_rgba(0,0,0,0.85)]">
        {/* Top Control Bar: Mobile shows natural "← Kembali" bar, Desktop shows archival strip + "Tutup" */}
        <div className="flex shrink-0 items-center justify-between border-b border-[#111111] bg-[#111111] px-4 py-3 text-white sm:px-7 sm:py-2.5">
          {/* Mobile Back Button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Kembali ke linimasa"
            className="inline-flex items-center gap-1.5 font-condensed text-xs tracking-[0.18em] text-white uppercase sm:hidden"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali</span>
          </button>

          {/* Desktop Label */}
          <span className="hidden font-condensed text-[11px] tracking-[0.22em] uppercase sm:inline">
            LEMBAR ARSIP KORAN • EDISI {editionNo} / 12 • {event.monthName} 2026
          </span>

          {/* Mobile Edition Indicator */}
          <span className="font-condensed text-[11px] tracking-[0.2em] text-neutral-300 uppercase sm:hidden">
            {event.monthName} 2026 • {editionNo}/12
          </span>

          {/* Desktop Close Button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup lembar koran"
            className="hidden items-center gap-1.5 border border-white/40 px-3 py-1 font-condensed text-[11px] tracking-[0.18em] text-white uppercase transition-colors hover:bg-white hover:text-black sm:inline-flex"
          >
            <span>Tutup</span>
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Scrollable Newspaper Page */}
        <div
          ref={scrollContainerRef}
          className="flex-1 overflow-y-auto overscroll-contain px-5 py-6 sm:px-10 sm:py-8 lg:px-14"
        >
          {/* NEWSPAPER MASTHEAD */}
          <header className="text-center">
            <div className="py-2 sm:py-4">
              <p className="font-old-english text-[2.4rem] leading-none font-normal tracking-wide text-[#111111] sm:text-6xl">
                Abyudaya Times
              </p>
            </div>

            <div className="border-t-[3px] border-b border-[#111111] py-[2px]" />
          </header>

          {/* FRONT-PAGE BANNER HEADLINE & STANDFIRST */}
          <section className="border-b border-[#111111] py-5 text-center sm:py-6">
            <h2
              id="newspaper-headline"
              className="mx-auto max-w-4xl font-editorial text-[1.75rem] leading-[1.14] font-bold tracking-tight text-[#111111] sm:text-5xl sm:leading-[1.08] lg:text-[3.3rem]"
            >
              {event.title}
            </h2>
            <p className="mx-auto mt-3.5 max-w-3xl font-editorial text-[15px] leading-relaxed italic text-[#2B2B2B] sm:mt-4 sm:text-lg">
              {event.shortIntro}
            </p>
          </section>

          {/* MAIN BROADSHEET EXPLANATION + INTEGRATED STATEMENTS */}
          <div className="mt-6 grid gap-7 border-b-2 border-[#111111] pb-7 sm:mt-7 sm:gap-8 sm:pb-8 lg:grid-cols-12">
            {/* LEFT 8 COLS: PHOTO + EXPLANATION */}
            <div className="lg:col-span-8 lg:border-r lg:border-[#111111]/35 lg:pr-8">
              <figure className="border border-[#111111] bg-[#EAE6DC] p-1.5 sm:p-2">
                <div className="relative aspect-[16/10] w-full overflow-hidden border border-[#111111]/40 bg-[#1A1A1A]">
                  {showPhoto && event.photo.imageUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={event.photo.imageUrl}
                      alt={`${event.monthName} 2026 — ${event.title}`}
                      referrerPolicy="no-referrer"
                      onError={() => setImgError(true)}
                      className={`photo-bw h-full w-full ${
                        event.photo.fitMode === "contain"
                          ? "bg-[#111111] object-contain"
                          : "object-cover object-center"
                      }`}
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-[#E8E4DA] p-6 text-center text-[#111111]">
                      <Camera className="h-7 w-7 text-[#111111]" />
                      <p className="mt-2 font-condensed text-xs font-semibold tracking-[0.26em] uppercase">
                        DOCUMENTARY IMAGE REQUIRED • {event.photo.catalogCode}
                      </p>
                      <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#333333]">
                        {event.photo.transparencyNote}
                      </p>
                      <a
                        href={event.photo.originalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-1 border border-[#111111] bg-[#111111] px-3 py-1 font-condensed text-[10px] tracking-[0.18em] text-white uppercase hover:bg-[#333333]"
                      >
                        <span>Lihat Sumber Liputan ({event.photo.source})</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  )}
                </div>
                <figcaption className="mt-2 border-t border-[#111111]/25 pt-2 text-[12px] leading-snug text-[#2A2A2A] sm:mt-2.5 sm:text-[11px]">
                  <p className="font-medium text-[#111111]">
                    {event.photo.caption}
                  </p>
                  <p className="mt-1 text-[11px] text-[#4A4A4A] sm:text-[10px]">
                    Kredit: {event.photo.photographer} / {event.photo.source} (
                    {event.photo.date}) —{" "}
                    <a
                      href={event.photo.originalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-[#111111] underline"
                    >
                      Tautan Asal
                    </a>
                  </p>
                </figcaption>
              </figure>

              {/* Dateline */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-y border-[#111111] py-2 font-condensed text-[11px] tracking-[0.16em] uppercase sm:mt-5">
                <span className="font-semibold text-[#111111]">
                  {event.location.toUpperCase()} —{" "}
                  {event.monthName.toUpperCase()} 2026
                </span>
                <span className="text-[#444444]">LAPORAN ARSIP REDAKSI</span>
              </div>

              {/* Body Copy: spacious single-column left-aligned on mobile, 2-column justified broadsheet on desktop */}
              <div className="mt-5 text-left font-editorial text-[16px] leading-[1.85] text-[#1A1A1A] sm:text-[15px] md:columns-2 md:gap-7 md:text-justify md:[column-rule:1px_solid_rgba(17,17,17,0.22)]">
                {event.leadNarrative.map((paragraph, idx) => (
                  <p
                    key={idx}
                    className={`mb-4 break-inside-avoid-column ${
                      idx === 0
                        ? "first-letter:float-left first-letter:mr-2.5 first-letter:font-editorial first-letter:text-5xl first-letter:leading-[0.82] first-letter:font-bold first-letter:text-[#111111]"
                        : ""
                    }`}
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>

            {/* RIGHT 4 COLS: PERNYATAAN & SIKAP TERCATAT + TANDA TANYA */}
            <aside className="flex flex-col justify-between space-y-6 lg:col-span-4">
              <div>
                <h3 className="border-b-2 border-[#111111] pb-1.5 font-condensed text-xs font-bold tracking-[0.24em] text-[#111111] uppercase">
                  PERNYATAAN &amp; SIKAP TERCATAT
                </h3>
                <div className="mt-4 space-y-4">
                  {event.quotes.map((q, idx) => (
                    <blockquote
                      key={idx}
                      className="border-l-2 border-[#111111] bg-[#EAE6DC] p-4"
                    >
                      <p className="font-editorial text-[15px] leading-relaxed italic text-[#111111] sm:text-sm">
                        {q.isSummary ? q.text : `“${q.text}”`}
                      </p>
                      <footer className="mt-2.5 border-t border-[#111111]/20 pt-2 text-xs text-[#333333] sm:text-[11px]">
                        <strong className="block text-[#111111]">
                          {q.speaker}
                        </strong>
                        <span>
                          {q.role} ({q.date})
                        </span>
                        {" • "}
                        <a
                          href={q.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-[#111111] underline"
                        >
                          {q.sourceLabel}
                        </a>
                      </footer>
                    </blockquote>
                  ))}
                </div>
              </div>

              {/* Editorial Pull-Question Box */}
              <div className="border-y-2 border-[#111111] bg-[#EAE6DC] px-4 py-5 text-center">
                <p className="font-condensed text-[10px] font-semibold tracking-[0.26em] text-[#333333] uppercase">
                  TANDA TANYA EDISI {event.monthName.toUpperCase()}
                </p>
                <p className="mt-2 font-editorial text-base font-semibold italic text-[#111111]">
                  &ldquo;{event.questionMark}&rdquo;
                </p>
              </div>
            </aside>
          </div>

          {/* COMPACT REFERENCES FOOTNOTE */}
          <div className="mt-6 pb-2">
            <h3 className="border-b border-[#111111] pb-1 font-condensed text-[11px] font-bold tracking-[0.24em] text-[#111111] uppercase">
              REFERENSI &amp; LIPUTAN TERKAIT
            </h3>
            <ol className="mt-3 grid gap-3 text-xs text-[#222222] sm:grid-cols-3">
              {event.references.map((ref, idx) => (
                <li
                  key={idx}
                  className="border-l border-[#111111]/30 pl-3"
                >
                  <span className="font-condensed font-bold">
                    [{String(idx + 1).padStart(2, "0")}]
                  </span>{" "}
                  <strong>{ref.publisher}</strong> ({ref.date}).{" "}
                  <em>{ref.title}</em>.{" "}
                  <a
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-0.5 font-semibold text-[#111111] underline"
                  >
                    <span>Tautan</span>
                    <ExternalLink className="h-2.5 w-2.5" />
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Sticky Newspaper Page-Turn Footer */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-t-2 border-[#111111] bg-[#EAE6DC] px-3 py-3 text-[#111111] sm:px-8">
          <button
            type="button"
            disabled={!prevEvent}
            onClick={() => prevEvent && onSelectEvent(prevEvent.monthIndex - 1)}
            className="inline-flex items-center gap-1 border border-[#111111] px-2.5 py-2 font-condensed text-[11px] font-semibold tracking-[0.14em] uppercase transition-colors hover:bg-[#111111] hover:text-white disabled:cursor-not-allowed disabled:opacity-35 sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-xs"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="sm:hidden">
              {prevEvent ? prevEvent.monthShort : "Awal"}
            </span>
            <span className="hidden sm:inline">
              {prevEvent ? `Edisi ${prevEvent.monthName}` : "Awal 2026"}
            </span>
          </button>

          <a
            href="#dinding-opini"
            onClick={onClose}
            className="text-center font-condensed text-[11px] font-semibold tracking-[0.14em] text-[#111111] uppercase underline underline-offset-4 hover:text-[#444444] sm:text-xs sm:tracking-[0.18em]"
          >
            <span className="sm:hidden">Ke Dinding Opini ↓</span>
            <span className="hidden sm:inline">
              Tulis Opini di Dinding Opini ↓
            </span>
          </a>

          <button
            type="button"
            disabled={!nextEvent}
            onClick={() => nextEvent && onSelectEvent(nextEvent.monthIndex - 1)}
            className="inline-flex items-center gap-1 border border-[#111111] px-2.5 py-2 font-condensed text-[11px] font-semibold tracking-[0.14em] uppercase transition-colors hover:bg-[#111111] hover:text-white disabled:cursor-not-allowed disabled:opacity-35 sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-xs"
          >
            <span className="sm:hidden">
              {nextEvent ? nextEvent.monthShort : "Akhir"}
            </span>
            <span className="hidden sm:inline">
              {nextEvent ? `Edisi ${nextEvent.monthName}` : "Akhir 2026"}
            </span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
