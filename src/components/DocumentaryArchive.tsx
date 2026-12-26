"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import gsap from "gsap";
import {
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  List,
  SlidersHorizontal,
  Camera,
  ExternalLink,
} from "lucide-react";
import type { DocumentaryEvent } from "@/types/documentary";
import { EventStoryModal } from "./EventStoryModal";

interface DocumentaryArchiveProps {
  events: DocumentaryEvent[];
}

// 3-tier vertical stagger (in px from top of flag zone) mirroring Le Monde's staggered flag rhythm
const FLAG_ROW_TOP_OFFSETS = [18, 86, 152, 42, 114, 24, 96, 156, 36, 108, 22, 134];

const ZOOM_LEVELS = [132, 168, 214]; // px per month column

export function DocumentaryArchive({ events }: DocumentaryArchiveProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [viewMode, setViewMode] = useState<"timeline" | "list">("timeline");
  const [zoomStep, setZoomStep] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [heroImgError, setHeroImgError] = useState(false);

  const trackRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  const pointerDownRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftRef = useRef(0);
  const dragDistanceRef = useRef(0);

  const activeEvent = events[selectedIndex] ?? events[0];
  const prevEvent = selectedIndex > 0 ? events[selectedIndex - 1] : null;
  const nextEvent =
    selectedIndex < events.length - 1 ? events[selectedIndex + 1] : null;

  const colWidth = ZOOM_LEVELS[zoomStep];

  useEffect(() => {
    setHeroImgError(false);
  }, [activeEvent.id]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !overlayRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".stage-fade",
        { opacity: 0, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.42,
          stagger: 0.05,
          ease: "power2.out",
          clearProps: "transform,opacity",
        }
      );
    }, overlayRef);

    return () => ctx.revert();
  }, [selectedIndex]);

  const centerMonthInTrack = useCallback(
    (index: number) => {
      const track = trackRef.current;
      if (!track) return;
      const itemCenter = 64 + index * colWidth + colWidth / 2;
      const targetLeft = itemCenter - track.clientWidth / 2;
      track.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: "smooth",
      });
    },
    [colWidth]
  );

  const selectMonth = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(events.length - 1, index));
      setSelectedIndex(clamped);
      centerMonthInTrack(clamped);
    },
    [events.length, centerMonthInTrack]
  );

  const handlePrev = useCallback(() => {
    selectMonth(selectedIndex > 0 ? selectedIndex - 1 : events.length - 1);
  }, [selectedIndex, events.length, selectMonth]);

  const handleNext = useCallback(() => {
    selectMonth(selectedIndex < events.length - 1 ? selectedIndex + 1 : 0);
  }, [selectedIndex, events.length, selectMonth]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (modalOpen) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      handleNext();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      handlePrev();
    }
  };

  const onMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const track = trackRef.current;
    if (!track) return;
    pointerDownRef.current = true;
    dragDistanceRef.current = 0;
    startXRef.current = e.pageX - track.offsetLeft;
    scrollLeftRef.current = track.scrollLeft;
  };

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!pointerDownRef.current || !trackRef.current) return;
    const x = e.pageX - trackRef.current.offsetLeft;
    const delta = x - startXRef.current;
    dragDistanceRef.current = Math.abs(delta);
    if (dragDistanceRef.current > 6 && !isDragging) {
      setIsDragging(true);
    }
    if (dragDistanceRef.current > 6) {
      e.preventDefault();
      trackRef.current.scrollLeft = scrollLeftRef.current - delta * 1.25;
    }
  };

  const endMouseDrag = () => {
    pointerDownRef.current = false;
    if (isDragging) {
      setTimeout(() => setIsDragging(false), 60);
    }
  };

  const hasHeroPhoto = Boolean(activeEvent.photo.imageUrl) && !heroImgError;

  return (
    <section
      id="arsip"
      aria-label="Arsip Interaktif Indonesia 2026"
      onKeyDown={handleKeyDown}
      tabIndex={-1}
      className="border-b border-white/15 bg-[#0A0A0A] outline-none"
    >
      <div className="mx-auto max-w-[1380px] px-4 pt-5 pb-10 sm:px-6 lg:px-8">
        {/* ================================================================
            SUB-HEADER: TITLE + LINIMASA / DAFTAR TOGGLE
            ================================================================ */}
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-condensed text-2xl font-medium tracking-[0.06em] text-white uppercase sm:text-3xl">
              JANUARI — DESEMBER 2026
            </h1>
            <p className="mt-0.5 font-condensed text-[11px] tracking-[0.24em] text-neutral-400 uppercase">
              12 BULAN. 12 TANDA TANYA.
            </p>
          </div>

          {/* Monochrome Segmented Toggle */}
          <div
            role="group"
            aria-label="Mode tampilan arsip"
            className="inline-flex border border-white/25 bg-[#121212]"
          >
            <button
              type="button"
              onClick={() => setViewMode("timeline")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 font-condensed text-[11px] tracking-[0.18em] uppercase transition-colors ${
                viewMode === "timeline"
                  ? "bg-white font-semibold text-black"
                  : "text-neutral-300 hover:text-white"
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Linimasa</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`inline-flex items-center gap-1.5 border-l border-white/20 px-3.5 py-1.5 font-condensed text-[11px] tracking-[0.18em] uppercase transition-colors ${
                viewMode === "list"
                  ? "bg-white font-semibold text-black"
                  : "text-neutral-300 hover:text-white"
              }`}
            >
              <List className="h-3.5 w-3.5" />
              <span>Daftar</span>
            </button>
          </div>
        </div>

        {viewMode === "timeline" ? (
          <>
            {/* ============================================================
                1. FULL-WIDTH B&W CINEMATIC PHOTO STAGE
                ============================================================ */}
            <div className="relative h-[460px] w-full overflow-hidden border border-white/15 bg-[#111111] sm:h-[470px] lg:h-[510px]">
              {hasHeroPhoto && activeEvent.photo.imageUrl ? (
                activeEvent.photo.fitMode === "contain" ? (
                  <>
                    {/* Subtle blurred monochrome backdrop + crisp uncropped portrait */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      key={`${activeEvent.id}-bg`}
                      src={activeEvent.photo.imageUrl}
                      alt=""
                      aria-hidden="true"
                      referrerPolicy="no-referrer"
                      className="photo-bw absolute inset-0 h-full w-full scale-110 object-cover opacity-25 blur-xl"
                    />
                    <div className="pointer-events-none absolute inset-x-0 top-3 flex h-[215px] items-center justify-center px-12 md:inset-y-0 md:left-0 md:top-0 md:h-full md:w-[54%] md:p-6 md:pb-10 md:pl-14">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        key={activeEvent.id}
                        src={activeEvent.photo.imageUrl}
                        alt={`${activeEvent.monthName} 2026 — ${activeEvent.title}`}
                        referrerPolicy="no-referrer"
                        onError={() => setHeroImgError(true)}
                        className="photo-bw h-full max-h-[430px] w-auto border border-white/20 object-contain shadow-[0_18px_45px_rgba(0,0,0,0.85)]"
                      />
                    </div>
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black via-black/75 to-black/15 md:bg-gradient-to-r md:from-black/10 md:via-black/60 md:to-black/95" />
                  </>
                ) : (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      key={activeEvent.id}
                      src={activeEvent.photo.imageUrl}
                      alt={`${activeEvent.monthName} 2026 — ${activeEvent.title}`}
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgError(true)}
                      className="photo-bw absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-500"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black via-black/75 to-black/20 md:bg-gradient-to-r md:from-black/25 md:via-black/55 md:to-black/92" />
                    <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-t from-black/80 via-transparent to-black/25 md:block" />
                  </>
                )
              ) : (
                <div className="plate-crosshair absolute inset-0 flex items-center bg-[#0F0F0F]">
                  <div className="hidden w-1/2 flex-col items-center justify-center p-10 text-center md:flex">
                    <div className="inline-flex items-center gap-2 border border-white/30 bg-black px-3 py-1 font-condensed text-[10px] tracking-[0.22em] text-white uppercase">
                      <Camera className="h-3.5 w-3.5" />
                      <span>{activeEvent.photo.catalogCode}</span>
                    </div>
                    <p className="mt-3 font-condensed text-sm tracking-[0.26em] text-white uppercase">
                      DOCUMENTARY IMAGE REQUIRED
                    </p>
                    <p className="mt-2 max-w-xs text-xs leading-relaxed text-neutral-400">
                      Foto pers berlisensi terbuka belum tersedia; tidak
                      menggunakan gambar AI.
                    </p>
                    <a
                      href={activeEvent.photo.originalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-1.5 border border-white/30 px-3 py-1.5 font-condensed text-[10px] tracking-[0.18em] text-white uppercase hover:bg-white hover:text-black"
                    >
                      <span>Liputan Asli ({activeEvent.photo.source})</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-black/55 to-black/95" />
                </div>
              )}

              {/* Left / Right Floating Navigation Arrows */}
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Peristiwa bulan sebelumnya"
                className="absolute top-28 left-1.5 z-20 flex h-10 w-9 items-center justify-center bg-black/65 text-white/90 transition-colors hover:bg-black/90 hover:text-white md:top-1/2 md:left-3 md:h-12 md:w-10 md:-translate-y-1/2"
              >
                <ChevronLeft className="h-6 w-6 md:h-7 md:w-7" />
              </button>

              <button
                type="button"
                onClick={handleNext}
                aria-label="Peristiwa bulan berikutnya"
                className="absolute top-28 right-1.5 z-20 flex h-10 w-9 items-center justify-center bg-black/65 text-white/90 transition-colors hover:bg-black/90 hover:text-white md:top-1/2 md:right-3 md:h-12 md:w-10 md:-translate-y-1/2"
              >
                <ChevronRight className="h-6 w-6 md:h-7 md:w-7" />
              </button>

              {/* Editorial Overlay Content: bottom-anchored on mobile for clean readability, right-side on desktop */}
              <div className="relative z-10 flex h-full items-end justify-start px-4 pb-11 md:items-center md:justify-end md:px-16 md:pb-0 lg:px-20">
                <div ref={overlayRef} className="w-full max-w-[460px] text-left">
                  <p className="stage-fade font-condensed text-[11px] tracking-[0.22em] text-neutral-300 uppercase sm:text-xs">
                    {activeEvent.monthName} 2026 • {activeEvent.themeTag}
                  </p>

                  <h2 className="stage-fade mt-1.5 font-condensed text-2xl leading-[1.08] font-semibold tracking-[0.02em] text-white uppercase sm:mt-2 sm:text-4xl lg:text-[2.65rem]">
                    {activeEvent.title}
                  </h2>

                  <p className="stage-fade mt-2.5 line-clamp-3 text-xs leading-relaxed text-neutral-200 sm:mt-3.5 sm:line-clamp-5 sm:text-sm sm:leading-relaxed">
                    {activeEvent.shortIntro}
                  </p>

                  <div className="stage-fade mt-4 flex flex-wrap items-center gap-3 sm:mt-5">
                    <button
                      type="button"
                      onClick={() => setModalOpen(true)}
                      className="inline-flex items-center justify-center bg-white px-5 py-2 text-xs font-semibold tracking-wide text-black transition-colors hover:bg-neutral-200"
                    >
                      Lihat Kisah
                    </button>

                    <span className="font-condensed text-[11px] tracking-[0.16em] text-neutral-400 uppercase">
                      {String(activeEvent.monthIndex).padStart(2, "0")} / 12
                      <span className="hidden sm:inline">
                        {" "}
                        • {activeEvent.location}
                      </span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Discreet Bottom Photo Attribution Strip */}
              <div className="absolute right-0 bottom-0 left-0 z-10 flex flex-wrap items-center justify-between gap-2 bg-black/65 px-4 py-1.5 text-[10px] text-neutral-300 backdrop-blur-[2px]">
                <span className="truncate">
                  <strong className="text-white">
                    {activeEvent.photo.mediaStatus === "event-2026-open"
                      ? "Foto 2026:"
                      : activeEvent.photo.mediaStatus === "archival-context-open"
                        ? `Arsip (${activeEvent.photo.date}):`
                        : "Media:"}
                  </strong>{" "}
                  {activeEvent.photo.photographer} / {activeEvent.photo.source}{" "}
                  ({activeEvent.photo.license})
                </span>
                <a
                  href={activeEvent.photo.originalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 text-white/80 underline underline-offset-2 hover:text-white"
                >
                  Sumber Foto
                </a>
              </div>
            </div>

            {/* ============================================================
                2. INTERACTIVE STAGGERED FLAG TIMELINE
                ============================================================ */}
            <div className="relative border-x border-b border-white/15 bg-[#0B0B0B]">
              {/* Left Floating White Zoom Controls (+ / -) */}
              <div className="absolute top-1/2 left-2.5 z-30 flex -translate-y-1/2 flex-col border border-black/20 bg-white text-black shadow-lg">
                <button
                  type="button"
                  onClick={() =>
                    setZoomStep((z) => Math.min(ZOOM_LEVELS.length - 1, z + 1))
                  }
                  disabled={zoomStep === ZOOM_LEVELS.length - 1}
                  aria-label="Perbesar skala linimasa"
                  className="flex h-8 w-8 items-center justify-center border-b border-black/15 transition-colors hover:bg-neutral-200 disabled:opacity-35"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoomStep((z) => Math.max(0, z - 1))}
                  disabled={zoomStep === 0}
                  aria-label="Perkecil skala linimasa"
                  className="flex h-8 w-8 items-center justify-center transition-colors hover:bg-neutral-200 disabled:opacity-35"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
              </div>

              {/* Scrollable / Draggable Staggered Flags Canvas */}
              <div
                ref={trackRef}
                onMouseDown={onMouseDown}
                onMouseMove={onMouseMove}
                onMouseUp={endMouseDrag}
                onMouseLeave={endMouseDrag}
                role="listbox"
                aria-label="Linimasa horizontal Januari hingga Desember 2026"
                className={`timeline-scroll relative cursor-grab overflow-x-auto ${
                  isDragging ? "dragging-timeline" : ""
                }`}
              >
                <div
                  className="relative h-[268px] pl-14 pr-16"
                  style={{
                    width: `${events.length * colWidth + 160}px`,
                  }}
                >
                  {/* Vertical Grid Lines & Bottom Month Axis */}
                  <div className="pointer-events-none absolute inset-0 pl-14 pr-16">
                    <div className="relative flex h-full">
                      {events.map((ev, idx) => {
                        const isSelected = idx === selectedIndex;
                        return (
                          <div
                            key={`grid-${ev.id}`}
                            style={{ width: `${colWidth}px` }}
                            className="relative h-full shrink-0 border-l border-white/10"
                          >
                            <div className="absolute right-0 bottom-0 left-0 border-t border-white/15 bg-[#0A0A0A] px-2.5 py-2">
                              <span
                                className={`font-condensed text-xs tracking-[0.18em] uppercase ${
                                  isSelected
                                    ? "font-semibold text-white"
                                    : "text-neutral-500"
                                }`}
                              >
                                {ev.monthShort} 2026
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Staggered Event Flags + Vertical Anchor Stems */}
                  {events.map((ev, idx) => {
                    const isSelected = idx === selectedIndex;
                    const topPx = FLAG_ROW_TOP_OFFSETS[idx] ?? 32;
                    const leftPx = 56 + idx * colWidth;

                    return (
                      <div
                        key={ev.id}
                        style={{
                          left: `${leftPx}px`,
                          top: `${topPx}px`,
                          bottom: "33px",
                        }}
                        className={`absolute ${isSelected ? "z-20" : "z-10"}`}
                      >
                        <div
                          className={`pointer-events-none absolute top-0 bottom-0 left-0 w-px transition-colors ${
                            isSelected ? "w-[2px] bg-white" : "bg-white/30"
                          }`}
                          aria-hidden="true"
                        />

                        <button
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => {
                            if (dragDistanceRef.current > 8) return;
                            selectMonth(idx);
                          }}
                          onDoubleClick={() => {
                            if (dragDistanceRef.current > 8) return;
                            selectMonth(idx);
                            setModalOpen(true);
                          }}
                          style={{
                            width: `${Math.max(colWidth + 46, 198)}px`,
                          }}
                          className={`group relative ml-[1px] block text-left transition-all duration-200 ${
                            isSelected
                              ? "bg-white text-black shadow-[0_10px_30px_rgba(0,0,0,0.8)]"
                              : "bg-[#B8B8B8] text-[#111111] hover:bg-[#E0E0E0]"
                          }`}
                        >
                          {isSelected && (
                            <div className="flex items-center justify-between bg-[#141414] px-2.5 py-1 font-condensed text-[9px] font-medium tracking-[0.2em] text-white uppercase">
                              <span>SEDANG DIPILIH</span>
                              <span>
                                EDISI {String(ev.monthIndex).padStart(2, "0")}/12
                              </span>
                            </div>
                          )}

                          <div className="px-2.5 py-2">
                            <p
                              className={`text-[10px] leading-tight ${
                                isSelected
                                  ? "font-medium text-neutral-600"
                                  : "text-neutral-700"
                              }`}
                            >
                              {ev.monthName} 2026 • {ev.themeTag}
                            </p>
                            <p className="mt-0.5 line-clamp-2 text-[12px] leading-snug font-semibold">
                              {ev.title}
                            </p>
                          </div>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </>
        ) : (
          /* ================================================================
             LIST VIEW MODE ("DAFTAR" — CHRONOLOGICAL 12-MONTH INDEX)
             ================================================================ */
          <div className="border border-white/15 bg-[#0E0E0E]">
            <div className="flex items-center justify-between border-b border-white/15 bg-[#141414] px-5 py-3">
              <span className="font-condensed text-xs tracking-[0.22em] text-white uppercase">
                INDEKS KRONOLOGIS • 12 BULAN INDONESIA 2026
              </span>
              <span className="font-condensed text-[11px] tracking-[0.18em] text-neutral-400 uppercase">
                JANUARI — DESEMBER 2026
              </span>
            </div>

            <div className="divide-y divide-white/10">
              {events.map((ev, idx) => (
                <div
                  key={ev.id}
                  className="flex flex-col justify-between gap-4 px-5 py-4 transition-colors hover:bg-[#161616] sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-condensed text-[11px] tracking-[0.2em] text-neutral-400 uppercase">
                      {String(ev.monthIndex).padStart(2, "0")} — {ev.monthName}{" "}
                      2026 • {ev.themeTag} • {ev.location}
                    </p>
                    <h3 className="mt-1 font-editorial text-lg font-semibold text-white">
                      {ev.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-neutral-400">
                      {ev.shortIntro}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedIndex(idx);
                        setViewMode("timeline");
                        setTimeout(() => centerMonthInTrack(idx), 60);
                      }}
                      className="border border-white/25 px-3 py-1.5 font-condensed text-[11px] tracking-[0.16em] text-neutral-300 uppercase hover:border-white hover:text-white"
                    >
                      Lihat di Linimasa
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedIndex(idx);
                        setModalOpen(true);
                      }}
                      className="bg-white px-3.5 py-1.5 font-condensed text-[11px] font-semibold tracking-[0.16em] text-black uppercase hover:bg-neutral-200"
                    >
                      Lihat Kisah
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* In-Page Newspaper Broadsheet Modal */}
      <EventStoryModal
        event={modalOpen ? activeEvent : null}
        prevEvent={prevEvent}
        nextEvent={nextEvent}
        onClose={() => setModalOpen(false)}
        onSelectEvent={(idx) => selectMonth(idx)}
      />
    </section>
  );
}
