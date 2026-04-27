/*
  Shared Tailwind fragments for repeated UI patterns.
*/

/* SEKCJA: powłoki i kontenery */
export const UI_SURFACE = "rounded-2xl border border-slate-700/70 bg-slate-900/70 transition-transform duration-200 hover:-translate-y-0.5";
export const UI_SURFACE_STRONG = "rounded-2xl border border-slate-600/70 bg-slate-900/95 transition-transform duration-200 hover:-translate-y-0.5";
export const UI_SURFACE_HEADER = "border-b border-slate-700/80 bg-slate-900/95";

/* SEKCJA: typografia wspólna dla etykiet i tekstów */
export const UI_TEXT_MUTED = "text-slate-300/85";
export const UI_TEXT_VALUE = "text-slate-50";
export const UI_TEXT_TITLE = "text-slate-100";
export const UI_LABEL = "mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400";

/* SEKCJA: pola formularzy i select */
export const UI_INPUT = "w-full rounded-xl border border-slate-700 bg-slate-950/85 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 transition-all focus:border-cyan-400/60 focus:outline-none focus:ring-2 focus:ring-cyan-400/20";
export const UI_SELECT = "peer w-full appearance-none rounded-xl border border-slate-700 bg-slate-950/90 py-2.5 pl-3.5 pr-10 text-sm text-slate-100 shadow-sm shadow-black/25 outline-none transition-all hover:border-slate-500 focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20 disabled:cursor-not-allowed disabled:opacity-60";
export const UI_SELECT_OPTION = "bg-slate-950 text-slate-100";

/* SEKCJA: przyciski akcji */
export const UI_BUTTON_PRIMARY = "relative inline-flex items-center gap-2 overflow-hidden rounded-xl border border-cyan-300/35 bg-gradient-to-r from-cyan-500/25 to-blue-500/25 px-4 py-2.5 text-[13px] font-semibold tracking-[0.04em] text-cyan-50 transition-transform duration-200 disabled:opacity-50";
export const UI_BUTTON_PRIMARY_HOVER = "transition-transform duration-200 hover:-translate-y-0.5";
export const UI_BUTTON_GHOST = "inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/75 font-semibold text-slate-200 transition-transform duration-200 hover:-translate-y-0.5 disabled:opacity-50";
export const UI_BUTTON_DANGER = "inline-flex items-center gap-2 rounded-xl border border-rose-400/40 bg-rose-500/10 px-2 py-2 text-[12px] font-semibold text-rose-300 transition-transform duration-200 hover:-translate-y-0.5 disabled:opacity-50";

/* SEKCJA: kompaktowe znaczniki statusu */
export const UI_BADGE = "inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest whitespace-nowrap";
