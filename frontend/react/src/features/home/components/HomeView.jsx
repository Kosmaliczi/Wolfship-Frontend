import { Icon } from "@/components/common/Icon";
import { UI_BADGE, UI_SURFACE, UI_SURFACE_HEADER, UI_TEXT_MUTED, UI_TEXT_TITLE, UI_TEXT_VALUE } from "@/components/common/uiFragments";

const HIGHLIGHTS = [
  {
    icon: "dashboard",
    title: "Dashboard",
    text: "Szybki podglad wszystkich przesylek, statusow i podstawowych wskaznikow.",
  },
  {
    icon: "package",
    title: "Przesylki",
    text: "Tworzenie, filtrowanie i anulowanie paczek w jednym miejscu.",
  },
  {
    icon: "search",
    title: "Tracking",
    text: "Wyszukiwanie przesylki po numerze i podglad trasy routingowej.",
  },
  {
    icon: "users",
    title: "Uzytkownicy",
    text: "Dostepne dla admina zarzadzanie kontami i rolami.",
  },
];

const STEPS = [
  "Zaloguj sie i otworz Home.",
  "Przejdz do Paczek, aby utworzyc lub sprawdzic przesylke.",
  "Uzyj Tracking, aby odczytac status i trase po tracking number.",
  "W panelu Konto zmienisz haslo bez wychodzenia z aplikacji.",
];

export function HomeView({ isAdmin }) {
  return (
    <div className="space-y-6 animate-fade-up">
      <section className={`${UI_SURFACE} p-6`}>
        <div className="flex items-start justify-between gap-6">
          <div className="max-w-3xl space-y-3">
            <div className={UI_BADGE}>Home</div>
            <h2 className={`${UI_TEXT_TITLE} font-display text-4xl tracking-wide uppercase italic`}>Wolship API w praktyce</h2>
            <p className={`${UI_TEXT_MUTED} text-sm leading-6`}>
              Ta sekcja pokazuje najwazniejsze funkcje strony: obsluge przesylek, sledzenie statusu, panel uzytkownikow
              i konto. Zaczynasz tutaj, a potem przechodzisz do odpowiedniej zakladki.
            </p>
          </div>
          <div className="hidden xl:flex items-center justify-center w-16 h-16 rounded-2xl bg-slate-900 border border-stone-500/40">
            <Icon n="dashboard" s={24} cls="text-slate-300" />
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {HIGHLIGHTS.map((item) => (
          <article key={item.title} className={`${UI_SURFACE} p-5`}>
            <div className={`${UI_SURFACE_HEADER} flex items-center gap-2 pb-3 mb-3`}>
              <Icon n={item.icon} s={16} cls="text-slate-300" />
              <h3 className={`${UI_TEXT_VALUE} text-sm font-semibold`}>{item.title}</h3>
            </div>
            <p className={`${UI_TEXT_MUTED} text-sm leading-6`}>{item.text}</p>
          </article>
        ))}
      </section>

      <section className={`${UI_SURFACE} p-6`}>
        <div className={`${UI_SURFACE_HEADER} flex items-center gap-2 pb-3 mb-4`}>
          <Icon n="check" s={16} cls="text-slate-300" />
          <h3 className={`${UI_TEXT_VALUE} text-sm font-semibold uppercase tracking-[0.08em]`}>Jak korzystac</h3>
        </div>
        <ol className="grid gap-3 xl:grid-cols-2">
          {STEPS.map((step, index) => (
            <li key={step} className="flex items-start gap-3 rounded-xl border border-slate-800 bg-slate-950/50 p-4">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-stone-500/40 text-[11px] font-bold text-slate-300">
                {index + 1}
              </span>
              <p className={`${UI_TEXT_MUTED} text-sm leading-6`}>{step}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className={`${UI_SURFACE} p-6`}>
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className={`${UI_TEXT_TITLE} text-lg font-semibold`}>Dostep</h3>
            <p className={`${UI_TEXT_MUTED} text-sm`}>Home jest punktem startowym dla wszystkich uzytkownikow.</p>
          </div>
          <div className={`${UI_BADGE} ${isAdmin ? "bg-stone-500/20 text-slate-200 ring-1 ring-stone-500/40" : "bg-slate-800 text-slate-300 ring-1 ring-slate-700"}`}>
            {isAdmin ? "Admin" : "Uzytkownik"}
          </div>
        </div>
      </section>
    </div>
  );
}