export interface DocumentaryPhoto {
  /** Direct open-license URL if legally embeddable; null renders archival plate */
  imageUrl: string | null;
  /** Descriptive caption in Indonesian */
  caption: string;
  /** Archival catalog code */
  catalogCode: string;
  /** Original source organization or repository */
  source: string;
  /** Photographer or copyright holder */
  photographer: string;
  /** Original article or media URL */
  originalUrl: string;
  /** Capture or publication date */
  date: string;
  /** License or reuse restriction notice */
  license: string;
  /** Media classification */
  mediaStatus: "event-2026-open" | "archival-context-open" | "placeholder-clearance";
  /** Optional fit mode so portrait posters stay uncropped inside landscape stages */
  fitMode?: "cover" | "contain";
  /** Transparency note */
  transparencyNote: string;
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
  monthIndex: number;
  monthName: string;
  monthShort: string;
  year: 2026;
  title: string;
  questionMark: string;
  location: string;
  themeTag: string;
  shortIntro: string;
  leadNarrative: string[];
  photo: DocumentaryPhoto;
  quotes: AttributedQuote[];
  references: SourceReference[];
}
