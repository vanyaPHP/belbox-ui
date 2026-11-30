import { cn } from "@/lib/utils";

const SIZES = {
  sm: { box: "size-7 rounded-lg", glyph: "size-4", word: "text-lg", sub: "text-[8px]" },
  md: { box: "size-8 rounded-lg", glyph: "size-[18px]", word: "text-xl", sub: "text-[9px]" },
  lg: { box: "size-11 rounded-xl", glyph: "size-6", word: "text-3xl", sub: "text-[11px]" },
};

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path d="M12 2.5 20.5 7v10L12 21.5 3.5 17V7L12 2.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M3.8 7.2 12 11.6l8.2-4.4M12 11.6v9.6" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="m7.8 4.8 8.3 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ size = "md", className }: { size?: keyof typeof SIZES; className?: string }) {
  const s = SIZES[size];
  return (
    <span className={cn("inline-flex items-center gap-2 select-none", className)}>
      <span
        className={cn(
          "flex items-center justify-center bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-sm shadow-blue-500/30",
          s.box,
        )}
      >
        <LogoMark className={s.glyph} />
      </span>
      <span className="flex items-start gap-1 leading-none">
        <span className={cn("font-extrabold tracking-tight text-gray-900 dark:text-white", s.word)}>белбокс</span>
        <span className={cn("mt-0.5 font-medium leading-[1.05] text-gray-500 dark:text-gray-400", s.sub)}>
          почта
          <br />и логистика
        </span>
      </span>
    </span>
  );
}
