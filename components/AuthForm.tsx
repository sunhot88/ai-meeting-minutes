"use client";

import { useState } from "react";

export type User = { id: string; email: string; name: string | null };

const field =
  "mt-1.5 w-full rounded-xl border border-line bg-paper/60 px-4 py-3 text-[15px] outline-none transition placeholder:text-muted/60 focus:border-ink focus:bg-white focus:ring-4 focus:ring-accent/15";

export default function AuthForm({
  onAuthed,
  initialMode = "login",
}: {
  onAuthed: (u: User) => void;
  initialMode?: "login" | "register";
}) {
  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "失敗");
      onAuthed(data.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "失敗");
    } finally {
      setLoading(false);
    }
  }

  const isLogin = mode === "login";

  return (
    <div className="fade-up mx-auto grid w-full max-w-4xl overflow-hidden rounded-[2rem] border border-line bg-card shadow-[0_30px_80px_-40px_rgba(22,19,15,0.35)] md:grid-cols-[0.9fr_1fr]">
      {/* 左側品牌面板（手機隱藏） */}
      <aside className="grain relative hidden flex-col justify-between overflow-hidden bg-ink p-9 text-paper md:flex">
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-accent/40 blur-3xl" />
        <div className="relative">
          <h2 className="text-3xl font-black leading-tight tracking-tight">
            開完會，
            <br />
            紀錄已經寫好了。
          </h2>
          <p className="mt-4 text-sm leading-7 text-paper/65">
            上傳錄音，自動取得帶時間軸的逐字稿、摘要與待辦事項。
          </p>
        </div>
        <ul className="relative space-y-3 text-sm text-paper/80">
          {["帶時間軸的完整逐字稿", "AI 摘要、重點與待辦", "錄音與紀錄只有你看得到"].map((t) => (
            <li key={t} className="flex items-center gap-3">
              <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent text-[11px] font-bold text-white">✓</span>
              {t}
            </li>
          ))}
        </ul>
      </aside>

      <form onSubmit={submit} className="p-6 sm:p-10">
        <h1 className="text-2xl font-black tracking-tight">{isLogin ? "歡迎回來" : "建立你的帳號"}</h1>
        <p className="mt-1.5 text-sm text-muted">
          {isLogin ? "登入後繼續使用錄音轉錄服務。" : "只需要 Email 和密碼，馬上開始。"}
        </p>

        {!isLogin && (
          <label className="mt-6 block text-sm font-semibold">
            名稱 <span className="font-normal text-muted">（選填）</span>
            <input className={field} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
          </label>
        )}
        <label className={`block text-sm font-semibold ${isLogin ? "mt-6" : "mt-4"}`}>
          Email
          <input
            className={field}
            type="email"
            required
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label className="mt-4 block text-sm font-semibold">
          密碼 {!isLogin && <span className="font-normal text-muted">（至少 8 個字元）</span>}
          <input
            className={field}
            type="password"
            required
            minLength={isLogin ? undefined : 8}
            autoComplete={isLogin ? "current-password" : "new-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>

        {error && (
          <p role="alert" className="mt-4 rounded-xl bg-accent-soft px-4 py-3 text-sm font-medium text-accent-ink">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-6 w-full rounded-full bg-ink px-5 py-3.5 text-sm font-semibold text-paper transition hover:bg-accent disabled:opacity-50"
        >
          {loading ? "處理中…" : isLogin ? "登入" : "建立帳號"}
        </button>

        <p className="mt-5 text-center text-sm text-muted">
          {isLogin ? "還沒有帳號？" : "已經有帳號？"}
          <button
            type="button"
            className="ml-1 font-semibold text-ink underline underline-offset-4 hover:text-accent"
            onClick={() => {
              setMode(isLogin ? "register" : "login");
              setError("");
            }}
          >
            {isLogin ? "免費註冊" : "登入"}
          </button>
        </p>
      </form>
    </div>
  );
}
