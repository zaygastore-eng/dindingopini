export type ChapterId = "babak-1" | "babak-2" | "babak-3" | "babak-4";

export interface DocumentaryPhoto {
  /** Direct open-license URL (e.g. Wikimedia Commons) if legally embeddable; null renders tasteful DOCUMENTARY IMAGE REQUIRED plate */
  imageUrl: string | null;
  /** Descriptive caption in Indonesian */
  caption: string;
  /** Archival catalog code displayed on editorial frames */
  catalogCode: string;
  /** Original source organization or repository */
  source: string;
  /** Photographer or copyright holder */
  photographer: string;
  /** Original article or Wikimedia Commons file URL */
  originalUrl: string;
  /** Capture or publication date */
  date: string;
  /** License or reuse restriction notice */
  license: string;
  /** Distinguishes exact 2026 event photography, contextual archival documentation, or placeholder awaiting licensed clearance */
  mediaStatus: "event-2026-open" | "archival-context-open" | "placeholder-clearance";
  /** Optional fit mode so portrait posters stay uncropped inside landscape stages */
  fitMode?: "cover" | "contain";
  /** Note displayed to reader for strict journalistic transparency */
  transparencyNote: string;
}

export interface TimelineBeat {
  date: string;
  title: string;
  description: string;
  verificationStatus: "terverifikasi" | "perlu-verifikasi-lanjutan";
}

export interface VerifiedFact {
  label: string;
  value: string;
  context: string;
  sourceLabel: string;
  sourceUrl: string;
  category: "fakta-terverifikasi" | "sorotan-publik";
}

export interface AttributedQuote {
  text: string;
  speaker: string;
  role: string;
  date: string;
  sourceLabel: string;
  sourceUrl: string;
  isSummary?: boolean;
}

export interface VideoCoverage {
  title: string;
  channel: string;
  publishedDate: string;
  /** Optional YouTube video ID if verified directly; otherwise links cleanly to verified search/channel */
  youtubeId?: string;
  externalUrl: string;
  note: string;
}

export interface SourceReference {
  title: string;
  publisher: string;
  date: string;
  url: string;
  type: "Laporan Berita" | "Dokumen Resmi" | "Kajian / Masyarakat Sipil" | "Arsip Media";
}

export interface DocumentaryEvent {
  id: string;
  slug: string;
  monthIndex: number; // 1 to 12
  monthName: string; // Januari .. Desember
  monthShort: string; // JAN .. DES
  year: 2026;
  chapterId: ChapterId;
  chapterNumber: string; // 01 .. 04
  title: string;
  questionMark: string;
  location: string;
  themeTag: string;
  shortIntro: string;
  leadNarrative: string[];
  photo: DocumentaryPhoto;
  secondaryPhotos?: DocumentaryPhoto[];
  chronology: TimelineBeat[];
  facts: VerifiedFact[];
  quotes: AttributedQuote[];
  videos: VideoCoverage[];
  relatedCoverage: SourceReference[];
  references: SourceReference[];
  verificationNote?: string;
}

export interface DocumentaryChapter {
  id: ChapterId;
  number: string; // "01" .. "04"
  roman: string; // "I" .. "IV"
  title: string; // Exact required uppercase title
  monthsRange: string;
  accentColor: string;
  subtitle: string;
  editorialIntro: string;
  keyQuestion: string;
  eventSlugs: string[];
}
