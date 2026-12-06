"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import AuthForm, { type User } from "@/components/AuthForm";
import Logo from "@/components/Logo";
import MeetingResult from "@/components/MeetingResult";
import { card, type MeetingListItem, type MeetingView } from "@/components/types";
import { fmtClock, fmtDate, fmtSize } from "@/components/format";

const SUPPORTED = ["mp3", "m4a", "wav", "webm", "ogg", "flac", "mp4"];

const field =
  "mt-2 w-full rounded-xl border border-line bg-paper/60 px-4 py-3 text-[15px] outline-none transition placeholder:text-muted/60 focus:border-ink focus:bg-white focus:ring-4 focus:ring-accent/15";

export default function AppShell({ initialMode = "login" }: { initialMode?: "login" | "register" }) {
  // undefined = 還在確認登入狀態；null = 未登入
  const [user, setUser] = useState<User | null | undefined>(undefined);

  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [current, setCurrent] = useState<MeetingView | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [history, setHistory] = useState<MeetingListItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [openingId, setOpeningId] = useState<string | null>(null);

  const loadHistory = useCallback(async () => {
    setHistoryLoading(true);
    try {
      const res = await fetch("/api/meetings");
      if (res.status === 401) return setUser(null);
      const data = await res.json();
      setHistory(data.meetings ?? []);
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        setUser(d.user ?? null);
        if (d.user) loadHistory();
      })
      .catch(() => setUser(null));
  }, [loadHistory]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setCurrent(null);
    setHistory([]);
    setFile(null);
    setTitle("");
  }

  /** 檢查並選定檔案（點選與拖曳共用） */
  function pickFile(f: File | null) {
    setError("");
    if (!f) return setFile(null);
    const ext = f.name.split(".").pop()?.toLowerCase() ?? "";
    if (!SUPPORTED.includes(ext)) {
      setError(`不支援 .${ext} 格式，請使用：${SUPPORTED.join("、")}`);
      if (inputRef.current) inputRef.current.value = "";
      return setFile(null);
    }
    if (f.size > 25 * 1024 * 1024) {
      setError("檔案超過 25MB 上限，請壓縮或切成較短的片段");
      if (inputRef.current) inputRef.current.value = "";
      return setFile(null);
    }
    setFile(f);
    if (!title.trim()) setTitle(f.name.replace(/\.[^.]+$/, ""));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file || !title.trim()) return;
    setLoading(true);
    setError("");
    setCurrent(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("title", title.trim());
      const res = await fetch("/api/transcribe", { method: "POST", body: fd });
      if (res.status === 401) return setUser(null);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "轉換失敗");

      const warnings = [
        data.saveError && `會議紀錄未能儲存：${data.saveError}`,
        data.audioError && `錄音檔未能儲存：${data.audioError}`,
      ].filter(Boolean);

      setCurrent({
        id: data.id,
        title: data.title,
        createdAt: new Date().toISOString(),
        durationSec: data.durationSec,
        transcript: data.transcript,
        segments: data.segments ?? [],
        summary: data.summary ?? null,
        summaryError: data.summaryError ?? undefined,
        notice: warnings.join("；") || undefined,
        hasAudio: Boolean(data.id) && !data.audioError,
      });
      if (data.id) loadHistory();
    } catch (err) {
      setError(err instanceof Error ? err.message : "轉換失敗");
    } finally {
      setLoading(false);
    }
  }

  async function openMeeting(id: string) {
    setOpeningId(id);
    setError("");
    try {
      const res = await fetch(`/api/meetings/${id}`);
      if (res.status === 401) return setUser(null);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "讀取失敗");
      const m = data.meeting;
      setCurrent({
        id: m.id,
        title: m.title,
        createdAt: m.createdAt,
        durationSec: m.durationSec,
        transcript: m.transcript,
        segments: m.segments,
        summary: m.summary,
        summaryError: m.error ?? undefined,
        hasAudio: Boolean(m.audio),
      });
      if (window.matchMedia("(max-width: 1023px)").matches) {
        document.getElementById("result")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "讀取失敗");
    } finally {
      setOpeningId(null);
    }
  }

  const displayName = user ? user.name || user.email.split("@")[0] : "";

  return (
    <>
      {/* 頂部列 */}
      <header className="sticky top-0 z-40 border-b border-line/70 bg-paper/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-5 sm:px-8">
          <Logo />
          {user && (
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent text-sm font-bold text-white">
                {displayName.slice(0, 1).toUpperCase()}
              </span>
              <span className="hidden max-w-[10rem] truncate text-sm font-semibold sm:block">{displayName}</span>
              <button
                onClick={logout}
                className="shrink-0 rounded-full border border-line px-3.5 py-1.5 text-xs font-semibold transition hover:border-ink hover:bg-ink/5"
              >
                登出
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-8 sm:px-8 sm:py-12">
        {user === undefined && (
          <div className="grid place-items-center py-32" role="status" aria-label="載入中">
            <div className="flex h-8 items-center gap-1" aria-hidden>
              {[0, 1, 2, 3, 4].map((i) => (
                <span key={i} className="wave-bar h-full w-1 rounded-full bg-ink" style={{ animationDelay: `${i * 0.12}s` }} />
              ))}
            </div>
          </div>
        )}

        {user === null && (
          <AuthForm
            initialMode={initialMode}
            onAuthed={(u) => {
              setUser(u);
              loadHistory();
            }}
          />
        )}

        {user && (
          <div className="grid gap-6 lg:grid-cols-[380px_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-10">
            {/* ───── 上傳 ───── */}
            <div className="min-w-0 lg:col-start-1">
              <p className="text-sm font-semibold text-muted">哈囉，{displayName}</p>
              <h1 className="mt-1 text-3xl font-black tracking-tight">新增會議紀錄</h1>

              <form onSubmit={onSubmit} className={`mt-5 ${card}`}>
                <label htmlFor="title" className="text-sm font-semibold">
                  會議名稱
                </label>
                <input
                  id="title"
                  type="text"
                  required
                  maxLength={100}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="例如：第一季產品週會"
                  className={field}
                />

                <div className="mt-5 text-sm font-semibold">錄音檔</div>
                <label
                  htmlFor="audio"
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(true);
                  }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragging(false);
                    pickFile(e.dataTransfer.files?.[0] ?? null);
                  }}
                  className={`mt-2 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-8 text-center transition ${
                    dragging
                      ? "border-accent bg-accent-soft"
                      : file
                        ? "border-ink/40 bg-paper/60"
                        : "border-line bg-paper/40 hover:border-ink/40 hover:bg-paper/70"
                  }`}
                >
                  {file ? (
                    <>
                      <span className="grid h-11 w-11 place-items-center rounded-full bg-ink text-paper">
                        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></svg>
                      </span>
                      <span className="mt-3 max-w-full truncate text-sm font-semibold">{file.name}</span>
                      <span className="mt-0.5 text-xs text-muted">{fmtSize(file.size)}　·　點擊更換檔案</span>
                    </>
                  ) : (
                    <>
                      <span className="grid h-11 w-11 place-items-center rounded-full bg-ink/5 text-ink">
                        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 16V4M7 9l5-5 5 5" /><path d="M4 16v3a1 1 0 001 1h14a1 1 0 001-1v-3" /></svg>
                      </span>
                      <span className="mt-3 text-sm font-semibold">點擊選擇，或把錄音拖曳到這裡</span>
                      <span className="mt-1 text-xs text-muted">單檔上限 25 MB</span>
                    </>
                  )}
                </label>
                <input
                  ref={inputRef}
                  id="audio"
                  type="file"
                  className="sr-only"
                  accept="audio/*,video/mp4,video/webm,.m4a,.mp3,.wav,.webm,.mp4,.ogg,.flac"
                  onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
                />
                <p className="mt-2.5 text-xs leading-5 text-muted">支援 {SUPPORTED.join("、")}</p>

                {error && (
                  <p role="alert" className="mt-4 rounded-xl bg-accent-soft px-4 py-3 text-sm font-medium text-accent-ink">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={!file || !title.trim() || loading}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-ink px-5 py-3.5 text-sm font-semibold text-paper transition hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-ink"
                >
                  {loading && (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-paper/30 border-t-paper" aria-hidden />
                  )}
                  {loading ? "轉錄中…" : "開始轉錄"}
                </button>
              </form>
            </div>

            {/* ───── 結果 ───── */}
            <div id="result" className="min-w-0 scroll-mt-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:pt-1">
              {loading ? (
                <div className={`${card} text-center`} role="status">
                  <div className="mx-auto flex h-14 items-center justify-center gap-1.5" aria-hidden>
                    {Array.from({ length: 9 }).map((_, i) => (
                      <span
                        key={i}
                        className="wave-bar h-full w-1.5 rounded-full bg-accent"
                        style={{ animationDelay: `${i * 0.1}s` }}
                      />
                    ))}
                  </div>
                  <p className="mt-4 text-lg font-bold">正在轉錄並整理會議內容…</p>
                  <p className="mx-auto mt-2 max-w-sm text-sm leading-7 text-muted">
                    先轉成逐字稿，再由 AI 整理摘要與待辦。檔案越長需要的時間越久，請先不要關閉頁面。
                  </p>
                  <div className="relative mx-auto mt-6 h-2 max-w-xs overflow-hidden rounded-full bg-paper-2">
                    <div className="shimmer absolute inset-0 bg-accent/60" />
                  </div>
                </div>
              ) : current ? (
                <MeetingResult m={current} />
              ) : (
                <div className="hidden rounded-3xl border-2 border-dashed border-line p-12 text-center lg:block">
                  <div className="mx-auto flex h-12 items-center justify-center gap-1.5 opacity-40" aria-hidden>
                    {[0.4, 0.8, 0.55, 1, 0.65, 0.9, 0.5].map((h, i) => (
                      <span key={i} className="w-1.5 rounded-full bg-ink" style={{ height: `${h * 100}%` }} />
                    ))}
                  </div>
                  <p className="mt-5 text-lg font-bold">你的會議紀錄會出現在這裡</p>
                  <p className="mt-1.5 text-sm text-muted">上傳一份新的錄音，或從左下角的歷史紀錄挑一場來看。</p>
                </div>
              )}
            </div>

            {/* ───── 歷史 ───── */}
            <section className="min-w-0 lg:col-start-1 lg:row-start-2">
              <div className="mb-3 flex items-baseline justify-between px-1">
                <h2 className="text-lg font-black tracking-tight">
                  歷史紀錄
                  {history.length > 0 && <span className="ml-2 text-sm font-semibold text-muted">{history.length}</span>}
                </h2>
                {historyLoading && <span className="text-xs text-muted">更新中…</span>}
              </div>

              {history.length === 0 && !historyLoading ? (
                <p className="rounded-2xl border border-dashed border-line px-5 py-8 text-center text-sm text-muted">
                  還沒有任何會議紀錄，
                  <br />
                  上傳第一份錄音試試看吧。
                </p>
              ) : (
                <ul className="space-y-2.5">
                  {history.map((h) => {
                    const active = current?.id === h.id;
                    return (
                      <li key={h.id}>
                        <button
                          onClick={() => openMeeting(h.id)}
                          disabled={openingId === h.id}
                          aria-current={active}
                          className={`group relative w-full overflow-hidden rounded-2xl border bg-card p-4 pl-5 text-left transition hover:-translate-y-0.5 hover:shadow-md ${
                            active ? "border-ink" : "border-line"
                          } ${openingId === h.id ? "opacity-60" : ""}`}
                        >
                          <span className={`absolute inset-y-0 left-0 w-1 transition ${active ? "bg-accent" : "bg-transparent group-hover:bg-ink/20"}`} />
                          <div className="flex items-start justify-between gap-3">
                            <span className="min-w-0 truncate text-[15px] font-bold">{h.title}</span>
                            {h.status === "failed" && (
                              <span className="shrink-0 rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-bold text-accent-ink">
                                整理失敗
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 text-xs text-muted">
                            {fmtDate(h.createdAt)}
                            {h.durationSec ? `　·　${fmtClock(h.durationSec)}` : ""}
                          </div>
                          {h.summary && <p className="mt-2 line-clamp-2 text-xs leading-5 text-ink/70">{h.summary}</p>}
                          <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-muted">
                            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></svg>
                            <span className="truncate">
                              {h.audioFilename ? `${h.audioFilename}${h.audioSize ? `（${fmtSize(h.audioSize)}）` : ""}` : "無錄音檔"}
                            </span>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>
        )}
      </main>
    </>
  );
}
