import { memo } from "react";

export const SectionHeader = memo(function SectionHeader({ eyebrow, title, description }) {
  return (
    <div className="rounded-2xl border border-slate-700/70 bg-slate-900/65 p-5 shadow-[0_18px_45px_-30px_rgba(15,23,42,0.9)]">
      <div className="max-w-3xl space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-slate-400/30 bg-slate-500/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-200">
          <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
          {eyebrow}
        </div>
        <h2 className="font-display text-3xl tracking-[0.03em] text-slate-100 md:text-4xl">
          {title}
        </h2>
        <p className="max-w-2xl text-sm leading-6 text-slate-300/90">{description}</p>
      </div>
    </div>
  );
});
