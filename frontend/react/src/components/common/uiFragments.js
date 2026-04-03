/*
  Shared Tailwind fragments for repeated UI patterns.
*/

/* SEKCJA: powłoki i kontenery */
export const UI_SURFACE = "bg-slate-900/50 border border-stone-500/40 rounded-2xl";
export const UI_SURFACE_STRONG = "bg-slate-900 border border-stone-500/40 rounded-2xl";
export const UI_SURFACE_HEADER = "bg-slate-950/80 border-b border-stone-500/35";

/* SEKCJA: typografia wspólna dla etykiet i tekstów */
export const UI_TEXT_MUTED = "text-slate-400";
export const UI_TEXT_VALUE = "text-slate-100";
export const UI_TEXT_TITLE = "text-slate-200";
export const UI_LABEL = "block text-[10px] font-bold uppercase tracking-[0.09em] text-slate-400 mb-1.5";

/* SEKCJA: pola formularzy i select */
export const UI_INPUT = "w-full bg-slate-900 border border-slate-800 text-slate-100 rounded-xl px-3.5 py-2.5 text-sm placeholder:text-slate-600 focus:outline-none focus:border-stone-500/60 focus:ring-1 focus:ring-stone-500/25 transition-all";
export const UI_SELECT = "peer w-full appearance-none rounded-xl border border-slate-800 bg-linear-to-b from-slate-900 to-slate-950 py-2.5 pl-3.5 pr-10 text-sm text-slate-100 shadow-sm shadow-black/20 transition-all outline-none hover:border-slate-600 focus:border-stone-500/60 focus:ring-1 focus:ring-stone-500/25 disabled:cursor-not-allowed disabled:opacity-60";
export const UI_SELECT_OPTION = "bg-slate-950 text-slate-100";

/* SEKCJA: przyciski akcji */
export const UI_BUTTON_PRIMARY = "relative overflow-hidden inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-[13px] font-bold tracking-wide transition-all bg-linear-to-r from-slate-800 to-slate-400 disabled:opacity-50";
export const UI_BUTTON_PRIMARY_HOVER = "before:absolute before:inset-0 before:bg-linear-to-r before:from-slate-400 before:to-slate-800 before:opacity-0 before:transition-opacity before:duration-700 hover:before:opacity-100";
export const UI_BUTTON_GHOST = "inline-flex items-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-stone-500 text-slate-400 hover:text-slate-200 disabled:opacity-50 font-semibold transition-all";
export const UI_BUTTON_DANGER = "inline-flex items-center gap-2 px-2 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 hover:border-red-500/30 text-red-400 text-[12px] font-semibold disabled:opacity-50 transition-all";

/* SEKCJA: kompaktowe znaczniki statusu */
export const UI_BADGE = "inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest whitespace-nowrap";