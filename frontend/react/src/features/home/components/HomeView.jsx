import { memo } from "react";
import { Icon } from "@/components/common/Icon";
import { UI_BADGE, UI_SURFACE, UI_TEXT_MUTED, UI_TEXT_TITLE, UI_TEXT_VALUE } from "@/components/common/uiFragments";

const HERO_BADGES = ["System operacyjny logistyki", "Zarzadzanie przesylkami", "Monitoring dostaw"];

const PILLARS = [
  {
    icon: "dashboard",
    title: "Pelna kontrola operacji",
    text: "Dashboard pokazuje liczbe przesylek, statusy i ryzyka operacyjne od razu po otwarciu aplikacji.",
    details: [
      "Krytyczne statusy i alerty widoczne od razu.",
      "Punkt startu do dalszej analizy bez przeladowan.",
    ],
  },
  {
    icon: "package",
    title: "Szybka obsluga przesylek",
    text: "Tworzenie, filtrowanie i anulowanie paczek dzieje sie w jednym miejscu bez przeladowan.",
    details: [
      "Mniej klikniec przy codziennej pracy.",
      "Sprawna obsluga rosnacej liczby zlecen i przewozow.",
    ],
  },
  {
    icon: "search",
    title: "Transparentny tracking",
    text: "Po numerze przesylki pokazujemy status i trase, co ulatwia komunikacje z klientem.",
    details: [
      "Szybkie odpowiedzi na pytania klienta.",
      "Lepsza kontrola etapu dostawy.",
    ],
  },
  {
    icon: "users",
    title: "Bezpieczne role zespolu",
    text: "Admin zarzadza kontami i uprawnieniami, a kazdy pracownik widzi tylko to, czego potrzebuje.",
    details: [
      "Czytelny podzial odpowiedzialnosci.",
      "Bezpieczne zarzadzanie dostepami.",
    ],
  },
];

export const HomeView = memo(function HomeView() {
  return (
    <div className="space-y-6">
      <section className={`${UI_SURFACE} p-7 md:p-10`}>
        <div className="space-y-5 text-center">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <div className={UI_BADGE}>WOLFSHIP</div>
            <span className="rounded-full border border-slate-400/25 bg-slate-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-200">
              OPERATIONS PLATFORM
            </span>
          </div>
          <h2 className={`${UI_TEXT_TITLE} mx-auto max-w-4xl text-4xl font-semibold leading-tight md:text-5xl`}>
            Infrastruktura cyfrowa dla nowoczesnej logistyki
          </h2>
          <p className={`${UI_TEXT_MUTED} mx-auto max-w-3xl text-sm leading-7 md:text-base`}>
            Wolfship centralizuje obsluge przesylek, monitoring statusow i administracje dostepem.
            Interfejs utrzymuje jednolity, techniczny styl komunikacji zgodny z pozostala czescia projektu.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {HERO_BADGES.map((badge) => (
              <span key={badge} className="rounded-full border border-slate-700 bg-slate-900/70 px-3 py-1 text-xs text-slate-300">
                {badge}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className={`${UI_SURFACE} w-full space-y-4 p-2 md:space-y-5 md:p-2.5`}>
        {PILLARS.map((item) => (
          <article
            key={item.title}
            className="home-pillar-card w-full rounded-xl border border-slate-800 bg-slate-950/40 px-3 py-2.5 md:px-4 md:py-3"
          >
            <div className="flex flex-col items-center gap-3 text-center md:flex-row md:items-start md:justify-center md:gap-7">
              <div className="min-w-0 md:w-[280px] md:shrink-0">
                <div className="flex items-center justify-center gap-3">
                  <Icon n={item.icon} s={16} cls="text-slate-300" />
                  <h3 className={`${UI_TEXT_VALUE} text-sm font-semibold uppercase tracking-[0.06em]`}>{item.title}</h3>
                </div>
              </div>

              <div className="min-w-0 md:max-w-[34rem]">
                <p className={`${UI_TEXT_MUTED} text-center text-sm leading-6`}>{item.text}</p>
                <div className="mt-3 space-y-2">
                  {item.details.map((detail) => (
                    <p key={detail} className="text-center text-xs leading-5 text-slate-400">
                      {detail}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
});
