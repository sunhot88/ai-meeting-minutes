import Link from "next/link";

export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  // 四根不等高的聲波條 = 錄音；整體是圓角方塊
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" rx="9" fill="var(--ink)" />
      <rect x="7" y="13" width="3" height="6" rx="1.5" fill="#fff" />
      <rect x="12.5" y="9" width="3" height="14" rx="1.5" fill="#fff" />
      <rect x="18" y="11.5" width="3" height="9" rx="1.5" fill="var(--accent)" />
      <rect x="23.5" y="14.5" width="3" height="3" rx="1.5" fill="#fff" />
    </svg>
  );
}

export default function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2.5 font-bold tracking-tight">
      <LogoMark />
      <span className="text-[17px]">AI 會議紀錄</span>
    </Link>
  );
}
