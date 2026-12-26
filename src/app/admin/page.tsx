"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Shield,
  Lock,
  LogOut,
  Pencil,
  Trash2,
  Check,
  X,
  ArrowLeft,
  RefreshCw,
} from "lucide-react";
import type { PublicOpinionEntry } from "@/app/api/opinions/route";

function formatDateTimeId(iso: string): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function AdminModerationPage() {
  const [adminPinInput, setAdminPinInput] = useState("");
  const [activeAdminPin, setActiveAdminPin] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);

  const [opinions, setOpinions] = useState<PublicOpinionEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchOpinions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/opinions", { cache: "no-store" });
      if (!res.ok) throw new Error("Gagal memuat pesan");
      const data = await res.json();
      setOpinions(Array.isArray(data.opinions) ? data.opinions : []);
    } catch {
      setActionError("Gagal memuat daftar opini.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeAdminPin) {
      fetchOpinions();
    }
  }, [activeAdminPin, fetchOpinions]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const trimmed = adminPinInput.trim();
    if (!trimmed) {
      setAuthError("Masukkan PIN Admin terlebih dahulu.");
      return;
    }

    setVerifying(true);
    try {
      const res = await fetch("/api/opinions/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: trimmed }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setAuthError(data.error || "PIN Admin salah.");
        return;
      }
      setActiveAdminPin(trimmed);
      setAdminPinInput("");
    } catch {
      setAuthError("Gagal memverifikasi PIN Admin.");
    } finally {
      setVerifying(false);
    }
  };

  const handleSaveEdit = async (id: string) => {
    if (!activeAdminPin) return;
    setActionError(null);
    const trimmed = editText.trim();
    if (trimmed.length < 5) {
      setActionError("Pesan minimal 5 karakter.");
      return;
    }

    setSavingId(id);
    try {
      const res = await fetch("/api/opinions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          message: trimmed,
          adminPin: activeAdminPin,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || "Gagal menyimpan perubahan.");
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
      setActionError("Terjadi gangguan koneksi.");
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!activeAdminPin) return;
    setActionError(null);
    setDeletingId(id);
    try {
      const res = await fetch(`/api/opinions?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: { "x-admin-pin": activeAdminPin },
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || "Gagal menghapus pesan.");
        return;
      }
      setOpinions((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
    } catch {
      setActionError("Terjadi gangguan koneksi.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white">
      {/* Top Bar */}
      <header className="border-b border-white/15 bg-[#111111]">
        <div className="mx-auto flex h-14 max-w-[1040px] items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Shield className="h-4 w-4 text-white" />
            <span className="font-condensed text-xs font-medium tracking-[0.22em] uppercase">
              Panel Moderasi Admin • Dinding Opini Kastrat
            </span>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 border border-white/25 px-3 py-1 font-condensed text-[11px] tracking-[0.16em] text-neutral-300 uppercase hover:border-white hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Kembali ke Website</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[1040px] px-4 py-10 sm:px-6">
        {!activeAdminPin ? (
          <div className="mx-auto max-w-md border border-white/20 bg-[#111111] p-7">
            <div className="flex items-center gap-2.5">
              <Lock className="h-5 w-5 text-white" />
              <h1 className="font-condensed text-lg font-medium tracking-[0.18em] uppercase">
                Masuk Admin Moderasi
              </h1>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-neutral-400">
              Masukkan PIN Admin untuk mengedit atau menghapus pesan di Dinding
              Opini.
            </p>

            <form onSubmit={handleLogin} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="admin-page-pin"
                  className="block font-condensed text-[11px] tracking-[0.2em] text-neutral-300 uppercase"
                >
                  PIN Admin
                </label>
                <input
                  id="admin-page-pin"
                  type="password"
                  autoFocus
                  value={adminPinInput}
                  onChange={(e) => setAdminPinInput(e.target.value)}
                  placeholder="Masukkan PIN..."
                  className="mt-1.5 w-full border border-white/25 bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-600 focus:border-white"
                />
              </div>

              {authError && (
                <p
                  role="alert"
                  className="border border-white/30 bg-[#1B1B1B] px-3 py-2 text-xs text-white"
                >
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={verifying}
                className="w-full bg-white px-4 py-2.5 font-condensed text-xs font-semibold tracking-[0.2em] text-black uppercase transition-colors hover:bg-neutral-200 disabled:opacity-50"
              >
                {verifying ? "Memverifikasi..." : "Masuk"}
              </button>
            </form>
          </div>
        ) : (
          <div>
            {/* Dashboard Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4">
              <div>
                <h1 className="font-condensed text-2xl font-medium tracking-[0.1em] uppercase">
                  Moderasi Pesan Dinding Opini
                </h1>
                <p className="mt-0.5 text-xs text-neutral-400">
                  Total {opinions.length} pesan tersimpan.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={fetchOpinions}
                  disabled={loading}
                  className="inline-flex items-center gap-1.5 border border-white/25 px-3 py-1.5 font-condensed text-[11px] tracking-[0.16em] text-white uppercase hover:bg-white hover:text-black disabled:opacity-50"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Muat Ulang</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveAdminPin(null);
                    setEditingId(null);
                    setConfirmDeleteId(null);
                  }}
                  className="inline-flex items-center gap-1.5 bg-white px-3.5 py-1.5 font-condensed text-[11px] font-semibold tracking-[0.16em] text-black uppercase hover:bg-neutral-200"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Keluar</span>
                </button>
              </div>
            </div>

            {actionError && (
              <p
                role="alert"
                className="mt-4 border border-white/30 bg-[#1B1B1B] px-4 py-2.5 text-xs text-white"
              >
                {actionError}
              </p>
            )}

            <div className="mt-6 space-y-3">
              {loading ? (
                <div className="border border-white/15 bg-[#111111] p-8 text-center text-xs tracking-[0.2em] text-neutral-400 uppercase">
                  Memuat daftar pesan...
                </div>
              ) : opinions.length === 0 ? (
                <div className="border border-white/15 bg-[#111111] p-8 text-center text-sm text-neutral-400">
                  Belum ada pesan di Dinding Opini.
                </div>
              ) : (
                opinions.map((entry) => {
                  const isEditing = editingId === entry.id;
                  const isConfirmingDelete = confirmDeleteId === entry.id;

                  return (
                    <article
                      key={entry.id}
                      className="border border-white/15 bg-[#111111] p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5 text-xs text-neutral-400">
                        <span className="font-semibold text-white">
                          {entry.author}
                        </span>
                        <span>
                          {formatDateTimeId(entry.createdAt)}
                          {entry.editedAt ? " • (diedit)" : ""}
                        </span>
                      </div>

                      {entry.replyTo && (
                        <div className="mt-3 border-l-2 border-white/40 bg-[#181818] px-3 py-1.5 text-xs text-neutral-300">
                          <span className="font-semibold">
                            Membalas {entry.replyTo.author}:
                          </span>{" "}
                          {entry.replyTo.message}
                        </div>
                      )}

                      {isEditing ? (
                        <div className="mt-3 space-y-3">
                          <textarea
                            rows={3}
                            maxLength={800}
                            value={editText}
                            onChange={(e) => setEditText(e.target.value)}
                            className="w-full border border-white/30 bg-[#0A0A0A] p-3 text-sm text-white focus:border-white"
                          />
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(null);
                                setEditText("");
                              }}
                              className="inline-flex items-center gap-1 border border-white/25 px-3 py-1.5 text-xs text-neutral-300 hover:text-white"
                            >
                              <X className="h-3.5 w-3.5" />
                              <span>Batal</span>
                            </button>
                            <button
                              type="button"
                              disabled={savingId === entry.id}
                              onClick={() => handleSaveEdit(entry.id)}
                              className="inline-flex items-center gap-1 bg-white px-3.5 py-1.5 text-xs font-semibold text-black hover:bg-neutral-200 disabled:opacity-50"
                            >
                              <Check className="h-3.5 w-3.5" />
                              <span>
                                {savingId === entry.id
                                  ? "Menyimpan..."
                                  : "Simpan"}
                              </span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-neutral-100">
                            {entry.message}
                          </p>

                          <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-white/10 pt-3 text-xs">
                            {isConfirmingDelete ? (
                              <div className="flex items-center gap-3">
                                <span className="text-white">
                                  Yakin hapus pesan ini?
                                </span>
                                <button
                                  type="button"
                                  disabled={deletingId === entry.id}
                                  onClick={() => handleDelete(entry.id)}
                                  className="bg-white px-3 py-1 font-semibold text-black hover:bg-neutral-200 disabled:opacity-50"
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
                                  onClick={() => {
                                    setEditingId(entry.id);
                                    setEditText(entry.message);
                                    setConfirmDeleteId(null);
                                  }}
                                  className="inline-flex items-center gap-1.5 border border-white/20 px-3 py-1 text-neutral-200 hover:border-white hover:text-white"
                                >
                                  <Pencil className="h-3 w-3" />
                                  <span>Edit</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setConfirmDeleteId(entry.id);
                                    setEditingId(null);
                                  }}
                                  className="inline-flex items-center gap-1.5 border border-white/20 px-3 py-1 text-neutral-200 hover:border-white hover:text-white"
                                >
                                  <Trash2 className="h-3 w-3" />
                                  <span>Hapus</span>
                                </button>
                              </>
                            )}
                          </div>
                        </>
                      )}
                    </article>
                  );
                })
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
