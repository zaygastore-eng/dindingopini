"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Send,
  MessageCircle,
  User,
  Reply,
  Pencil,
  Trash2,
  X,
  Check,
} from "lucide-react";
import type {
  PublicOpinionEntry,
  ReplyReference,
} from "@/app/api/opinions/route";

const OWNER_TOKENS_STORAGE_KEY = "dinding-opini-kastrat-owner-tokens";

function formatTimeId(iso: string): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

function formatDayLabel(iso: string): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

function getInitial(name: string): string {
  const cleaned = name.trim();
  if (!cleaned) return "A";
  return cleaned[0].toUpperCase();
}

export function PublicOpinionSection() {
  const [opinions, setOpinions] = useState<PublicOpinionEntry[]>([]);
  const [ownerTokens, setOwnerTokens] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [author, setAuthor] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [message, setMessage] = useState("");

  // Reply state
  const [replyTarget, setReplyTarget] = useState<ReplyReference | null>(null);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  // Inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  // Inline delete confirm state
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const chatScrollRef = useRef<HTMLDivElement>(null);
  const composerInputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(OWNER_TOKENS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          setOwnerTokens(parsed);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const scrollToBottom = useCallback((smooth = true) => {
    const el = chatScrollRef.current;
    if (!el) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: smooth ? "smooth" : "auto",
    });
  }, []);

  const fetchOpinions = useCallback(async () => {
    try {
      const res = await fetch("/api/opinions", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal memuat opini.");
      }
      const list: PublicOpinionEntry[] = Array.isArray(data.opinions)
        ? [...data.opinions].reverse()
        : [];
      setOpinions(list);
    } catch (error) {
      setOpinions([]);
      setErrorMsg(
        error instanceof Error
          ? error.message
          : "Gagal memuat opini. Coba muat ulang halaman."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOpinions();
  }, [fetchOpinions]);

  useEffect(() => {
    if (!loading && opinions.length > 0) {
      scrollToBottom(false);
    }
  }, [loading, scrollToBottom]);

  const sendMessage = async () => {
    setErrorMsg(null);
    const trimmed = message.trim();

    if (trimmed.length < 5) {
      setErrorMsg("Tuliskan pesan minimal 5 karakter.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/opinions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author: isAnonymous ? "" : author,
          isAnonymous,
          message: trimmed,
          replyTo: replyTarget,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Gagal mengirim opini.");
        return;
      }

      if (data.opinion) {
        setOpinions((prev) => [...prev, data.opinion]);
        if (typeof data.ownerToken === "string" && data.ownerToken) {
          setOwnerTokens((prev) => {
            const next = { ...prev, [data.opinion.id]: data.ownerToken };
            try {
              window.localStorage.setItem(
                OWNER_TOKENS_STORAGE_KEY,
                JSON.stringify(next)
              );
            } catch {
              // Ignore storage errors
            }
            return next;
          });
        }
        setTimeout(() => scrollToBottom(true), 60);
      }
      setMessage("");
      setReplyTarget(null);
    } catch {
      setErrorMsg("Terjadi gangguan koneksi saat mengirim opini.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    await sendMessage();
  };

  const handleTextareaKeyDown = (
    e: React.KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!submitting && message.trim().length > 0) {
        sendMessage();
      }
    }
  };

  const startReply = (entry: PublicOpinionEntry) => {
    setReplyTarget({
      id: entry.id,
      author: entry.author,
      message: entry.message.slice(0, 140),
    });
    setConfirmDeleteId(null);
    setEditingId(null);
    setTimeout(() => composerInputRef.current?.focus(), 40);
  };

  const startEdit = (entry: PublicOpinionEntry) => {
    setEditingId(entry.id);
    setEditText(entry.message);
    setConfirmDeleteId(null);
    setErrorMsg(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditText("");
  };

  const saveEdit = async (id: string) => {
    setErrorMsg(null);
    const trimmed = editText.trim();
    if (trimmed.length < 5) {
      setErrorMsg("Pesan hasil edit minimal 5 karakter.");
      return;
    }

    setSavingEdit(true);
    try {
      const res = await fetch("/api/opinions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          message: trimmed,
          ownerToken: ownerTokens[id] || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Gagal menyimpan perubahan pesan.");
        return;
      }
      if (data.opinion) {
        setOpinions((prev) =>
          prev.map((item) => (item.id === id ? data.opinion : item))
        );
      }
      setEditingId(null);
      setEditText("");
    } catch {
      setErrorMsg("Terjadi gangguan koneksi saat mengedit pesan.");
    } finally {
      setSavingEdit(false);
    }
  };

  const deleteMessage = async (id: string) => {
    setErrorMsg(null);
    setDeletingId(id);
    try {
      const headers: Record<string, string> = {};
      if (ownerTokens[id]) headers["x-owner-token"] = ownerTokens[id];

      const res = await fetch(`/api/opinions?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers,
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Gagal menghapus pesan.");
        return;
      }
      setOpinions((prev) => prev.filter((item) => item.id !== id));
      if (replyTarget?.id === id) setReplyTarget(null);
      setConfirmDeleteId(null);
    } catch {
      setErrorMsg("Terjadi gangguan koneksi saat menghapus pesan.");
    } finally {
      setDeletingId(null);
    }
  };

  const jumpToMessage = (targetId: string) => {
    const el = document.getElementById(`chat-msg-${targetId}`);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    setHighlightedId(targetId);
    setTimeout(() => setHighlightedId(null), 1400);
  };

  return (
    <section
      id="dinding-opini"
      aria-labelledby="dinding-opini-heading"
      className="border-b border-white/15 bg-[#0A0A0A] py-14 sm:py-18"
    >
      <div className="mx-auto max-w-[1040px] px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="mb-8 text-center">
          <p className="font-condensed text-[11px] tracking-[0.26em] text-neutral-400 uppercase">
            RUANG SUARA WARGA • TERBUKA &amp; BEBAS
          </p>
          <h2
            id="dinding-opini-heading"
            className="mt-2 font-condensed text-3xl font-semibold tracking-[0.04em] text-white uppercase sm:text-4xl"
          >
            DINDING OPINI
          </h2>
          <p className="mt-2 font-editorial text-base italic text-neutral-300 sm:text-lg">
            &ldquo;Setelah melihat perjalanan Indonesia sepanjang 2026,
            bagaimana pendapat Anda?&rdquo;
          </p>
        </div>

        {/* Unified Monochrome Chat Room Container */}
        <div className="overflow-hidden border border-white/20 bg-[#101010] shadow-[0_20px_50px_rgba(0,0,0,0.65)]">
          {/* Chat Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 bg-[#151515] px-4 py-3.5 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-white text-black">
                <MessageCircle className="h-4 w-4" />
              </div>
              <div>
                <p className="font-condensed text-xs font-medium tracking-[0.2em] text-white uppercase">
                  Forum Percakapan Dinding Opini
                </p>
                <p className="flex items-center gap-1.5 text-[11px] text-neutral-400">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-white" />
                  <span>Terbuka untuk umum • Kirim bebas atau anonim</span>
                </p>
              </div>
            </div>

            <span className="border border-white/20 bg-[#0A0A0A] px-2.5 py-1 font-condensed text-[11px] tracking-[0.18em] text-neutral-300 uppercase">
              {opinions.length} Pesan
            </span>
          </div>

          {/* Scrollable Chat Messages Feed */}
          <div
            ref={chatScrollRef}
            className="h-[460px] overflow-y-auto bg-[#0C0C0C] px-4 py-6 sm:px-6"
          >
            {loading ? (
              <div className="flex h-full items-center justify-center text-xs tracking-[0.22em] text-neutral-500 uppercase">
                Memuat percakapan...
              </div>
            ) : opinions.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-[#161616] text-neutral-400">
                  <MessageCircle className="h-5 w-5" />
                </div>
                <p className="mt-4 font-editorial text-lg text-white">
                  Belum ada pesan di ruang diskusi ini.
                </p>
                <p className="mt-1 max-w-sm text-xs leading-relaxed text-neutral-400">
                  Mulai percakapan dengan mengetik pendapat Anda di kolom pesan
                  di bawah.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {opinions.map((entry, idx) => {
                  const isMine = Boolean(ownerTokens[entry.id]);

                  const isEditing = editingId === entry.id;
                  const isConfirmingDelete = confirmDeleteId === entry.id;
                  const isHighlighted = highlightedId === entry.id;

                  const currentDay = formatDayLabel(entry.createdAt);
                  const prevDay =
                    idx > 0 ? formatDayLabel(opinions[idx - 1].createdAt) : "";
                  const showDayDivider = currentDay && currentDay !== prevDay;

                  return (
                    <React.Fragment key={entry.id}>
                      {showDayDivider && (
                        <div className="my-4 flex justify-center">
                          <span className="rounded-full border border-white/15 bg-[#161616] px-3 py-0.5 font-condensed text-[10px] tracking-[0.2em] text-neutral-400 uppercase">
                            {currentDay}
                          </span>
                        </div>
                      )}

                      <div
                        id={`chat-msg-${entry.id}`}
                        className={`group flex items-end gap-2.5 rounded-xl p-1 transition-colors ${
                          isMine ? "justify-end" : "justify-start"
                        } ${isHighlighted ? "bg-white/10" : ""}`}
                      >
                        {!isMine && (
                          <div
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/20 bg-[#1A1A1A] font-condensed text-xs font-semibold text-white"
                            aria-hidden="true"
                          >
                            {entry.isAnonymous ? (
                              <User className="h-3.5 w-3.5 text-neutral-300" />
                            ) : (
                              getInitial(entry.author)
                            )}
                          </div>
                        )}

                        <div
                          className={`flex max-w-[85%] flex-col sm:max-w-[72%] ${
                            isMine ? "items-end" : "items-start"
                          }`}
                        >
                          <span className="mb-1 px-1 text-[11px] font-medium text-neutral-400">
                            {isMine ? `${entry.author} (Anda)` : entry.author}
                          </span>

                          {isEditing ? (
                            <div className="w-full min-w-[260px] rounded-2xl border border-white/40 bg-[#161616] p-3 text-white sm:min-w-[360px]">
                              <textarea
                                rows={3}
                                maxLength={800}
                                value={editText}
                                onChange={(e) => setEditText(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === "Escape") cancelEdit();
                                }}
                                aria-label="Edit isi pesan"
                                className="w-full resize-y rounded-lg border border-white/20 bg-[#0A0A0A] px-3 py-2 text-sm text-white focus:border-white"
                              />
                              <div className="mt-2 flex items-center justify-between gap-2">
                                <span className="text-[10px] text-neutral-400">
                                  {editText.length} / 800
                                </span>
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={cancelEdit}
                                    className="inline-flex items-center gap-1 rounded-full border border-white/20 px-3 py-1 text-[11px] text-neutral-300 hover:border-white hover:text-white"
                                  >
                                    <X className="h-3 w-3" />
                                    <span>Batal</span>
                                  </button>
                                  <button
                                    type="button"
                                    disabled={savingEdit}
                                    onClick={() => saveEdit(entry.id)}
                                    className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-black hover:bg-neutral-200 disabled:opacity-50"
                                  >
                                    <Check className="h-3 w-3" />
                                    <span>
                                      {savingEdit ? "Menyimpan..." : "Simpan"}
                                    </span>
                                  </button>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div
                              className={`relative px-4 py-2.5 text-sm leading-relaxed shadow-sm ${
                                isMine
                                  ? "rounded-2xl rounded-br-sm bg-white text-black"
                                  : "rounded-2xl rounded-bl-sm border border-white/15 bg-[#1B1B1B] text-neutral-100"
                              }`}
                            >
                              {entry.replyTo && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    entry.replyTo &&
                                    jumpToMessage(entry.replyTo.id)
                                  }
                                  className={`mb-2 block w-full rounded-lg border-l-2 px-2.5 py-1.5 text-left text-xs transition-opacity hover:opacity-80 ${
                                    isMine
                                      ? "border-black/60 bg-black/10 text-black/80"
                                      : "border-white/60 bg-white/8 text-neutral-300"
                                  }`}
                                >
                                  <span className="block text-[10px] font-semibold">
                                    Membalas {entry.replyTo.author}
                                  </span>
                                  <span className="line-clamp-2 opacity-85">
                                    {entry.replyTo.message}
                                  </span>
                                </button>
                              )}

                              <p className="whitespace-pre-wrap break-words">
                                {entry.message}
                              </p>

                              <div
                                className={`mt-1 flex items-center justify-end gap-1.5 text-[10px] ${
                                  isMine ? "text-black/55" : "text-neutral-500"
                                }`}
                              >
                                {entry.editedAt && <span>(diedit)</span>}
                                <span>{formatTimeId(entry.createdAt)}</span>
                              </div>
                            </div>
                          )}

                          {/* Bubble Action Bar: Balas (all), Edit & Hapus (owner only) */}
                          {!isEditing && (
                            <div className="mt-1.5 flex flex-wrap items-center gap-3 px-1 text-[11px] text-neutral-500">
                              {isConfirmingDelete ? (
                                <div className="flex items-center gap-2 rounded-full border border-white/25 bg-[#161616] px-2.5 py-0.5 text-[11px] text-white">
                                  <span>Hapus pesan ini?</span>
                                  <button
                                    type="button"
                                    disabled={deletingId === entry.id}
                                    onClick={() => deleteMessage(entry.id)}
                                    className="font-semibold text-white underline hover:text-neutral-300"
                                  >
                                    {deletingId === entry.id
                                      ? "Menghapus..."
                                      : "Ya, Hapus"}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="text-neutral-400 hover:text-white"
                                  >
                                    Batal
                                  </button>
                                </div>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => startReply(entry)}
                                    className="inline-flex items-center gap-1 transition-colors hover:text-white"
                                  >
                                    <Reply className="h-3 w-3" />
                                    <span>Balas</span>
                                  </button>

                                  {isMine && (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => startEdit(entry)}
                                        className="inline-flex items-center gap-1 transition-colors hover:text-white"
                                      >
                                        <Pencil className="h-3 w-3" />
                                        <span>Edit</span>
                                      </button>

                                      <button
                                        type="button"
                                        onClick={() =>
                                          setConfirmDeleteId(entry.id)
                                        }
                                        className="inline-flex items-center gap-1 transition-colors hover:text-white"
                                      >
                                        <Trash2 className="h-3 w-3" />
                                        <span>Hapus</span>
                                      </button>
                                    </>
                                  )}
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </React.Fragment>
                  );
                })}
              </div>
            )}
          </div>

          {/* Chat Composer Footer Bar */}
          <form
            onSubmit={handleSubmit}
            className="border-t border-white/15 bg-[#141414] px-4 py-3.5 sm:px-6"
          >
            {replyTarget && (
              <div className="mb-3 flex items-start justify-between gap-3 rounded-xl border-l-2 border-white bg-[#1C1C1C] px-3.5 py-2 text-xs">
                <div className="min-w-0">
                  <p className="font-semibold text-white">
                    Membalas {replyTarget.author}
                  </p>
                  <p className="truncate text-neutral-400">
                    {replyTarget.message}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setReplyTarget(null)}
                  aria-label="Batalkan balasan"
                  className="shrink-0 p-0.5 text-neutral-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex min-w-0 flex-1 items-center gap-2 sm:flex-initial">
                <label
                  htmlFor="opinion-author"
                  className="shrink-0 font-condensed text-[10px] tracking-[0.2em] text-neutral-400 uppercase"
                >
                  Nama:
                </label>
                <input
                  id="opinion-author"
                  type="text"
                  maxLength={50}
                  disabled={isAnonymous}
                  value={isAnonymous ? "Anonim" : author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Nama / Alias (opsional)"
                  className="min-w-0 flex-1 rounded-full border border-white/20 bg-[#0A0A0A] px-3 py-1.5 text-xs text-white placeholder:text-neutral-600 focus:border-white disabled:opacity-50 sm:w-56 sm:flex-initial sm:py-1"
                />
              </div>

              <div className="flex shrink-0 items-center gap-3 sm:gap-4">
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-neutral-300">
                  <input
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="h-3.5 w-3.5 accent-white"
                  />
                  <span>Anonim</span>
                </label>
                <span className="font-condensed text-[10px] tracking-[0.16em] text-neutral-500">
                  {message.length} / 800
                </span>
              </div>
            </div>

            {errorMsg && (
              <p
                role="alert"
                className="mb-2.5 rounded-lg border border-white/25 bg-[#1D1D1D] px-3 py-1.5 text-xs text-white"
              >
                {errorMsg}
              </p>
            )}

            <div className="flex items-end gap-2.5">
              <textarea
                ref={composerInputRef}
                id="opinion-message"
                rows={1}
                maxLength={800}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={handleTextareaKeyDown}
                placeholder={
                  replyTarget
                    ? `Tulis balasan untuk ${replyTarget.author}...`
                    : "Ketik opini Anda di sini... (Enter untuk kirim, Shift+Enter baris baru)"
                }
                className="max-h-32 min-h-[44px] flex-1 resize-none rounded-2xl border border-white/20 bg-[#0A0A0A] px-4 py-2.5 text-sm leading-relaxed text-white placeholder:text-neutral-500 focus:border-white"
              />

              <button
                type="submit"
                disabled={submitting}
                aria-label="Kirim opini"
                className="inline-flex h-[44px] shrink-0 items-center justify-center gap-2 rounded-full bg-white px-5 font-condensed text-xs font-semibold tracking-[0.18em] text-black uppercase transition-colors hover:bg-neutral-200 disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">
                  {submitting ? "Mengirim..." : "Kirim"}
                </span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
