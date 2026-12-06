import Link from "next/link";
import Logo from "@/components/Logo";

const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-semibold text-paper transition duration-200 hover:-translate-y-0.5 hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const btnGhost =
  "inline-flex items-center justify-center gap-2 rounded-full border border-ink/20 px-6 py-3.5 text-sm font-semibold transition duration-200 hover:border-ink hover:bg-ink/5";

const Arrow = () => (
  <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M4 10h12M11 5l5 5-5 5" />
  </svg>
);

/* ───────────── 導覽列 ───────────── */
function Nav() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-paper/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-5 sm:px-8">
        <Logo />
        <nav className="hidden items-center gap-8 text-sm font-medium text-muted md:flex">
          <a href="#features" className="transition hover:text-ink">在做什麼</a>
          <a href="#who" className="transition hover:text-ink">給誰用</a>
          <a href="#how" className="transition hover:text-ink">怎麼開始</a>
          <a href="#faq" className="transition hover:text-ink">常見問題</a>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/login" className="rounded-full px-3 py-2 text-sm font-semibold transition hover:bg-ink/5 sm:px-4">
            登入
          </Link>
          <Link href="/register" className="rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-paper transition hover:bg-accent sm:px-5">
            免費註冊
          </Link>
        </div>
      </div>
    </header>
  );
}

/* ───────────── Hero 右側的產品示意（範例資料） ───────────── */
function HeroPreview() {
  const bars = [0.4, 0.8, 0.55, 1, 0.65, 0.9, 0.35, 0.75, 0.5, 0.95, 0.6, 0.4, 0.85, 0.55, 0.7, 0.45, 0.9, 0.6, 0.35, 0.8];
  return (
    <div className="fade-up d3 relative mx-auto w-full max-w-md lg:max-w-none">
      <div className="absolute -inset-4 -z-10 rounded-[2.5rem] bg-gradient-to-br from-accent/25 via-accent-soft to-transparent blur-2xl" />
      <div className="overflow-hidden rounded-3xl border border-line bg-card shadow-[0_30px_80px_-30px_rgba(22,19,15,0.35)]">
        {/* 視窗列 */}
        <div className="flex items-center gap-1.5 border-b border-line bg-paper-2/60 px-4 py-3">
          <span className="h-2.5 w-2.5 rounded-full bg-ink/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-ink/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-ink/15" />
          <span className="ml-3 truncate text-xs font-medium text-muted">第一季產品週會</span>
          <span className="ml-auto shrink-0 rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-bold tracking-wide text-accent-ink">
            範例畫面
          </span>
        </div>

        <div className="space-y-4 p-5 sm:p-6">
          {/* 錄音波形 */}
          <div className="flex items-center gap-3 rounded-2xl bg-ink px-4 py-3 text-paper">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent">
              <svg viewBox="0 0 20 20" className="h-3.5 w-3.5 translate-x-px" fill="#fff" aria-hidden><path d="M6 4l11 6-11 6z" /></svg>
            </span>
            <div className="flex h-8 flex-1 items-center gap-[3px] overflow-hidden" aria-hidden>
              {bars.map((h, i) => (
                <span
                  key={i}
                  className="wave-bar w-[3px] shrink-0 rounded-full bg-paper/80"
                  style={{ height: `${h * 100}%`, animationDelay: `${(i % 7) * 0.12}s` }}
                />
              ))}
            </div>
            <span className="shrink-0 font-mono text-xs text-paper/60">12:08</span>
          </div>

          {/* 摘要 */}
          <div>
            <div className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-accent-ink">摘要</div>
            <p className="text-[13px] leading-6 text-ink/85">
              團隊確認新官網於 4 月 18 日上線，設計稿本週五前定稿，行銷素材由 Mary 負責在下週提供。
            </p>
          </div>

          {/* 待辦 */}
          <div>
            <div className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-accent-ink">待辦事項</div>
            <ul className="space-y-2">
              {[
                ["完成設計稿定稿", "Amy", "週五前"],
                ["準備上線簡報", "John", "週三"],
                ["提供行銷素材", "Mary", "下週"],
              ].map(([t, o, d]) => (
                <li key={t} className="flex items-center gap-3 rounded-xl border border-line bg-paper/60 px-3 py-2.5 text-[13px]">
                  <span className="h-4 w-4 shrink-0 rounded border-[1.5px] border-ink/30" />
                  <span className="min-w-0 flex-1 truncate font-medium">{t}</span>
                  <span className="hidden shrink-0 rounded-full bg-ink/5 px-2 py-0.5 text-[11px] text-muted min-[400px]:inline">{o}</span>
                  <span className="shrink-0 rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent-ink">{d}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* 時間軸 */}
          <div>
            <div className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-accent-ink">時間軸</div>
            <ol className="relative ml-1.5 border-l-2 border-line">
              {[
                ["00:00", "大家早，先確認上週的進度。"],
                ["02:41", "官網上線日期定在四月十八號。"],
              ].map(([t, s]) => (
                <li key={t} className="relative pb-3 pl-5 last:pb-0">
                  <span className="absolute -left-[7px] top-1 h-3 w-3 rounded-full border-2 border-ink bg-card" />
                  <div className="font-mono text-[11px] text-muted">{t}</div>
                  <div className="text-[13px] leading-6">{s}</div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ───────────── Hero ───────────── */
function Hero() {
  return (
    <section className="grain relative overflow-hidden">
      <div className="pointer-events-none absolute -right-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-accent/10 blur-3xl" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 pb-20 pt-14 sm:px-8 sm:pt-20 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:pb-28 lg:pt-24">
        <div>
          <div className="fade-up inline-flex items-center gap-2 rounded-full border border-line bg-card px-3.5 py-1.5 text-xs font-semibold text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            錄音丟進來，紀錄走出去
          </div>
          <h1 className="fade-up d1 mt-6 text-[2.9rem] font-black leading-[1.08] tracking-tight sm:text-6xl lg:text-[4.4rem]">
            開完會，
            <br />
            紀錄已經
            <span className="relative ml-1 inline-block whitespace-nowrap">
              <span className="relative z-10">寫好了。</span>
              <span className="absolute inset-x-0 bottom-1 z-0 h-[0.42em] -skew-x-6 rounded-sm bg-accent/30" />
            </span>
          </h1>
          <p className="fade-up d2 mt-6 max-w-xl text-base leading-8 text-muted sm:text-lg">
            上傳會議錄音，自動產生帶時間軸的逐字稿、重點摘要與待辦事項。
            不用再邊開會邊猛打字，也不用事後花一小時重聽。
          </p>
          <div className="fade-up d3 mt-9 flex flex-col gap-3 sm:flex-row">
            <Link href="/register" className={btnPrimary}>
              免費註冊，開始使用 <Arrow />
            </Link>
            <Link href="/login" className={btnGhost}>
              我已經有帳號
            </Link>
          </div>
          <p className="fade-up d4 mt-5 text-xs leading-6 text-muted">
            支援 mp3、m4a、wav、webm、ogg、flac、mp4　·　單檔 25 MB 以內　·　錄音與紀錄只有你看得到
          </p>
        </div>
        <HeroPreview />
      </div>
    </section>
  );
}

/* ───────────── 功能 ───────────── */
function Features() {
  const iconCls = "h-5 w-5";
  return (
    <section id="features" className="scroll-mt-20 border-t border-line bg-paper-2/50">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
        <p className="text-sm font-bold tracking-[0.16em] text-accent-ink">在做什麼</p>
        <h2 className="mt-3 max-w-2xl text-3xl font-black leading-tight tracking-tight sm:text-5xl">
          把一小時的會議，變成三分鐘能讀完的文件。
        </h2>

        <div className="mt-12 grid gap-4 md:grid-cols-6">
          {/* 逐字稿 */}
          <article className="rounded-3xl border border-line bg-card p-7 md:col-span-4">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-ink text-paper">
              <svg viewBox="0 0 24 24" className={iconCls} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M12 7v5l3 2" /><circle cx="12" cy="12" r="9" /></svg>
            </div>
            <h3 className="mt-5 text-xl font-bold">帶時間軸的完整逐字稿</h3>
            <p className="mt-2 max-w-md text-sm leading-7 text-muted">
              每一段話都標好起訖時間，想確認「他剛剛到底怎麼說」，直接對照錄音找到那一秒。整份全文也能一鍵複製。
            </p>
            <div className="mt-6 grid gap-2 sm:grid-cols-2">
              {[
                ["00:00 – 00:07", "各位早安，我們開始今天的週會。"],
                ["00:07 – 00:15", "先從上週的進度開始報告。"],
              ].map(([t, s]) => (
                <div key={t} className="rounded-xl border border-line bg-paper/60 p-3.5">
                  <div className="font-mono text-[11px] text-accent-ink">{t}</div>
                  <div className="mt-1 text-[13px] leading-6">{s}</div>
                </div>
              ))}
            </div>
          </article>

          {/* 安全 */}
          <article className="rounded-3xl bg-ink p-7 text-paper md:col-span-2">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-accent text-white">
              <svg viewBox="0 0 24 24" className={iconCls} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 018 0v3" /></svg>
            </div>
            <h3 className="mt-5 text-xl font-bold">只有你看得到</h3>
            <p className="mt-2 text-sm leading-7 text-paper/65">
              每一筆紀錄和錄音都綁定你的帳號。別人無法讀取你的會議，也聽不到你的錄音。
            </p>
          </article>

          {/* 摘要待辦 */}
          <article className="rounded-3xl border border-line bg-card p-7 md:col-span-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-accent-soft text-accent-ink">
              <svg viewBox="0 0 24 24" className={iconCls} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M9 11l3 3 8-8" /><path d="M20 12v6a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h9" /></svg>
            </div>
            <h3 className="mt-5 text-xl font-bold">摘要、重點、待辦，一次整理好</h3>
            <p className="mt-2 text-sm leading-7 text-muted">
              AI 讀完整場會議，寫出簡短摘要、列出重點，並把「誰要在什麼時候做什麼」獨立成待辦清單。逐字稿沒提到的，不會亂編。
            </p>
          </article>

          {/* 歷史 */}
          <article className="rounded-3xl border border-line bg-card p-7 md:col-span-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-accent-soft text-accent-ink">
              <svg viewBox="0 0 24 24" className={iconCls} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M3 12a9 9 0 109-9 9 9 0 00-6.4 2.6L3 8" /><path d="M3 3v5h5" /><path d="M12 8v4l3 2" /></svg>
            </div>
            <h3 className="mt-5 text-xl font-bold">歷史紀錄，隨時回頭看</h3>
            <p className="mt-2 text-sm leading-7 text-muted">
              每場會議都幫你存好：名稱、日期、錄音、逐字稿與整理結果。下個月要查某個決議，點開就有。
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}

/* ───────────── 給誰用 ───────────── */
function Who() {
  const people = [
    { n: "01", t: "專案經理與主管", d: "週會、站會、跨部門會議，會後立刻發出一份清楚的紀錄與待辦。" },
    { n: "02", t: "新創與小團隊", d: "沒有專職祕書也沒關係，每場討論都留下可以回頭查的完整文字。" },
    { n: "03", t: "研究者與記者", d: "訪談、課堂與演講錄音，快速變成可以搜尋、引用的逐字稿。" },
    { n: "04", t: "學生與自由工作者", d: "讀書會、客戶討論、腦力激盪，重點與承諾事項一個都不漏。" },
  ];
  return (
    <section id="who" className="scroll-mt-20 bg-ink text-paper">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
        <p className="text-sm font-bold tracking-[0.16em] text-accent">給誰用</p>
        <h2 className="mt-3 max-w-2xl text-3xl font-black leading-tight tracking-tight sm:text-5xl">
          只要你需要開會、訪談或上課，就用得到。
        </h2>
        <div className="mt-12 grid gap-px overflow-hidden rounded-3xl border border-paper/15 bg-paper/15 sm:grid-cols-2">
          {people.map((p) => (
            <div key={p.n} className="bg-ink p-7 transition hover:bg-paper/[0.04] sm:p-9">
              <div className="font-mono text-sm text-accent">{p.n}</div>
              <h3 className="mt-4 text-xl font-bold">{p.t}</h3>
              <p className="mt-2 text-sm leading-7 text-paper/60">{p.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────── 怎麼開始 ───────────── */
function How() {
  const steps = [
    { t: "註冊帳號", d: "只需要 Email 和密碼，不用綁信用卡，幾秒鐘就能完成。" },
    { t: "上傳錄音", d: "幫會議取個名字，選擇錄音檔，按下「開始轉錄」就可以去喝杯咖啡。" },
    { t: "取得紀錄", d: "逐字稿、摘要、重點與待辦一次到位，之後也能隨時回來聽錄音。" },
  ];
  return (
    <section id="how" className="scroll-mt-20">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
        <p className="text-sm font-bold tracking-[0.16em] text-accent-ink">怎麼開始</p>
        <h2 className="mt-3 max-w-2xl text-3xl font-black leading-tight tracking-tight sm:text-5xl">
          三個步驟，兩分鐘內上手。
        </h2>
        <ol className="mt-12 grid gap-4 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.t} className="relative rounded-3xl border border-line bg-card p-7">
              <span className="text-6xl font-black leading-none text-accent/25">{i + 1}</span>
              <h3 className="mt-4 text-xl font-bold">{s.t}</h3>
              <p className="mt-2 text-sm leading-7 text-muted">{s.d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ───────────── FAQ ───────────── */
function Faq() {
  const items = [
    ["支援哪些錄音格式？", "mp3、m4a、wav、webm、ogg、flac、mp4。單一檔案請在 25 MB 以內；較長的會議可以先壓縮，或切成幾段再上傳。"],
    ["我的錄音會被別人看到嗎？", "不會。每一筆紀錄都綁定你的帳號，只有登入後的你自己能查看逐字稿並播放錄音。"],
    ["會議有好幾個人，能分辨誰在說話嗎？", "目前依語句停頓分段並標上時間，還不會標示說話者。摘要與待辦會盡量從內容中抓出負責人，沒提到就標示「未指定」。"],
    ["AI 整理的內容一定正確嗎？", "AI 只根據逐字稿整理，不會憑空編造，但仍可能有誤聽或遺漏，重要決議建議對照逐字稿與錄音確認。"],
  ];
  return (
    <section id="faq" className="scroll-mt-20 border-t border-line bg-paper-2/50">
      <div className="mx-auto max-w-3xl px-5 py-20 sm:px-8 sm:py-24">
        <h2 className="text-3xl font-black tracking-tight sm:text-4xl">常見問題</h2>
        <div className="mt-8 divide-y divide-line rounded-3xl border border-line bg-card">
          {items.map(([q, a]) => (
            <details key={q} className="group px-6 py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold [&::-webkit-details-marker]:hidden">
                {q}
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ink/5 text-lg leading-none transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm leading-7 text-muted">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────── 結尾 CTA + Footer ───────────── */
function FinalCta() {
  return (
    <section className="px-5 pb-20 sm:px-8 sm:pb-28">
      <div className="grain relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-accent px-7 py-16 text-center text-white sm:px-12 sm:py-24">
        <div className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-white/15 blur-3xl" />
        <h2 className="relative mx-auto max-w-2xl text-3xl font-black leading-tight tracking-tight sm:text-5xl">
          下一場會議，不必再有人當書記。
        </h2>
        <p className="relative mx-auto mt-4 max-w-lg text-sm leading-7 text-white/85 sm:text-base">
          現在註冊，上傳第一份錄音，看看整理好的紀錄長什麼樣子。
        </p>
        <div className="relative mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/register"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-7 py-4 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-black"
          >
            免費註冊 <Arrow />
          </Link>
          <Link href="/login" className="rounded-full px-5 py-4 text-sm font-semibold text-white/90 underline-offset-4 hover:underline">
            已有帳號？登入
          </Link>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-5 py-8 text-sm text-muted sm:flex-row sm:items-center sm:px-8">
        <Logo />
        <p>© 2026 AI 會議紀錄　·　錄音變成逐字稿、摘要與待辦</p>
      </div>
    </footer>
  );
}

export default function Landing() {
  return (
    <>
      <Nav />
      <main className="flex-1">
        <Hero />
        <Features />
        <Who />
        <How />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
