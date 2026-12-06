"use client";

import { useState } from "react";
import { card, type MeetingView } from "./types";
import { fmtClock, fmtDate } from "./format";

const label = "text-[11px] font-bold uppercase tracking-[0.14em] text-accent-ink";

export default function MeetingResult({ m }: { m: MeetingView }) {
  const [copied, setCopied] = useState(false);
  const [tab, setTab] = useState<"text" | "timeline">("text");
  const { summary, segments } = m;
  const hasTimeline = segments.length > 0;

  return (
    <div className="fade-up min-w-0 space-y-4 [overflow-wrap:anywhere]">
      {/* 標題與資訊 */}
      <header className="px-1">
        <h2 className="text-2xl font-black leading-tight tracking-tight sm:text-3xl">{m.title ?? "會議紀錄"}</h2>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
          {m.createdAt && <span>{fmtDate(m.createdAt)}</span>}
          {m.durationSec ? (
            <>
              <span aria-hidden>·</span>
              <span>長度 {fmtClock(m.durationSec)}</span>
            </>
          ) : null}
          {summary && (
            <>
              <span aria-hidden>·</span>
              <span>{summary.actionItems.length} 項待辦</span>
            </>
          )}
        </div>
      </header>

      {m.notice && (
        <p className="rounded-2xl bg-amber-100 px-4 py-3 text-sm font-medium text-amber-900">{m.notice}</p>
      )}
      {m.summaryError && (
        <p className="rounded-2xl bg-accent-soft px-4 py-3 text-sm font-medium text-accent-ink">
          AI 整理失敗：{m.summaryError}
        </p>
      )}

      {/* 錄音 */}
      {m.hasAudio && m.id && (
        <section className="rounded-3xl bg-ink p-4 text-paper sm:p-5">
          <div className="mb-2.5 flex items-center gap-2 px-1 text-xs font-semibold text-paper/70">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" /> 原始錄音
          </div>
          <audio
            key={m.id}
            controls
            preload="none"
            className="h-11 w-full rounded-full"
            src={`/api/meetings/${m.id}/audio`}
          />
        </section>
      )}

      {summary && (
        <>
          {/* 摘要 */}
          <section className="rounded-3xl bg-accent-soft p-6 sm:p-8">
            <div className={label}>摘要</div>
            <p className="mt-3 text-[17px] font-medium leading-8 sm:text-lg">{summary.summary}</p>
          </section>

          {/* 重點 + 待辦 */}
          <div className="grid gap-4 lg:grid-cols-2">
            <section className={card}>
              <div className={label}>重點</div>
              {summary.keyPoints.length > 0 ? (
                <ol className="mt-4 space-y-3.5">
                  {summary.keyPoints.map((k, i) => (
                    <li key={i} className="flex gap-3 text-sm leading-7">
                      <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ink font-mono text-[11px] font-bold text-paper">
                        {i + 1}
                      </span>
                      <span className="min-w-0">{k}</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-3 text-sm text-muted">沒有擷取到重點。</p>
              )}
            </section>

            <section className={card}>
              <div className={label}>待辦事項</div>
              {summary.actionItems.length > 0 ? (
                <ul className="mt-4 space-y-2.5">
                  {summary.actionItems.map((a, i) => (
                    <li key={i} className="rounded-2xl border border-line bg-paper/60 p-3.5">
                      <div className="flex gap-3">
                        <span className="mt-1 h-4 w-4 shrink-0 rounded-[5px] border-[1.5px] border-ink/35" />
                        <span className="min-w-0 text-sm font-medium leading-6">{a.task}</span>
                      </div>
                      <div className="mt-2.5 flex flex-wrap gap-1.5 pl-7 text-[11px]">
                        <span className="rounded-full bg-ink/5 px-2.5 py-1 text-muted">
                          負責人　<b className="font-semibold text-ink">{a.owner ?? "未指定"}</b>
                        </span>
                        <span className="rounded-full bg-accent-soft px-2.5 py-1 text-accent-ink">
                          期限　<b className="font-semibold">{a.dueDate ?? "未指定"}</b>
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-muted">這場會議沒有待辦事項。</p>
              )}
            </section>
          </div>
        </>
      )}

      {/* 逐字稿 / 時間軸 */}
      <section className={card}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="tablist" className="inline-flex rounded-full bg-paper-2 p-1 text-sm font-semibold">
            {[
              ["text", "完整逐字稿"],
              ...(hasTimeline ? [["timeline", "時間軸"]] : []),
            ].map(([k, t]) => (
              <button
                key={k}
                role="tab"
                aria-selected={tab === k}
                onClick={() => setTab(k as "text" | "timeline")}
                className={`rounded-full px-4 py-1.5 transition ${
                  tab === k ? "bg-ink text-paper shadow-sm" : "text-muted hover:text-ink"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard.writeText(m.transcript);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
            className="rounded-full border border-line px-4 py-1.5 text-xs font-semibold transition hover:border-ink hover:bg-ink/5"
          >
            {copied ? "✓ 已複製" : "複製全文"}
          </button>
        </div>

        {tab === "text" || !hasTimeline ? (
          <div className="mt-5 whitespace-pre-wrap text-[15px] leading-8 text-ink/90">{m.transcript}</div>
        ) : (
          <ol className="relative ml-2 mt-6 border-l-2 border-line">
            {segments.map((seg, i) => (
              <li key={i} className="relative pb-5 pl-6 last:pb-0">
                <span className="absolute -left-[7px] top-1.5 h-3 w-3 rounded-full border-2 border-ink bg-card" />
                <div className="inline-block rounded-full bg-accent-soft px-2.5 py-0.5 font-mono text-[11px] font-semibold text-accent-ink">
                  {fmtClock(seg.startSec)} – {fmtClock(seg.endSec)}
                </div>
                <p className="mt-1.5 text-[15px] leading-7">{seg.text}</p>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
