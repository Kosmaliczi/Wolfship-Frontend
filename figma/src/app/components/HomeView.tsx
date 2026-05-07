import { Activity, ArrowRight, ClipboardList, Package, QrCode, Route, Search, Shield, ShoppingBag, Users } from 'lucide-react';
import type { Role, SectionId } from '../data';

interface HomeViewProps {
  role: Role;
  userName: string;
  onNavigate: (view: SectionId) => void;
}

const ROLE_CONFIG = {
  recipient: {
    eyebrow: 'Panel odbiorcy',
    subtitle: 'Twoje centrum zarządzania przesyłkami. Śledź paczki i pobieraj etykiety.',
    accent: {
      badge: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
      gradient: 'from-emerald-500/10 via-emerald-500/5 to-transparent',
    },
    actions: [
      {
        label: 'Śledzenie przesyłki',
        desc: 'Sprawdź status i pełną historię dostawy',
        view: 'tracking' as SectionId,
        icon: Search,
      },
      {
        label: 'Moje przesyłki',
        desc: 'Przeglądaj przesyłki, twórz nowe i pobieraj etykiety PDF',
        view: 'shipments' as SectionId,
        icon: ShoppingBag,
      },
    ],
  },
  courier: {
    eyebrow: 'Panel kuriera',
    subtitle: 'Twoje zadania dostawy i narzędzia operacyjne na dziś.',
    accent: {
      badge: 'border-sky-500/30 bg-sky-500/10 text-sky-300',
      gradient: 'from-sky-500/10 via-sky-500/5 to-transparent',
    },
    actions: [
      {
        label: 'Moje zadania',
        desc: 'Lista przypisanych zadań dostawy z hubu',
        view: 'tasks' as SectionId,
        icon: ClipboardList,
      },
      {
        label: 'Skan przesyłki',
        desc: 'Zarejestruj checkpoint kurierski',
        view: 'scan' as SectionId,
        icon: QrCode,
      },
      {
        label: 'Dashboard',
        desc: 'Statystyki i szybkie podsumowanie dnia',
        view: 'dashboard' as SectionId,
        icon: Activity,
      },
    ],
  },
  admin: {
    eyebrow: 'Panel administratora',
    subtitle: 'Zarządzasz całym systemem Wolfship — użytkownikami, operacjami i routingiem.',
    accent: {
      badge: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
      gradient: 'from-amber-500/10 via-amber-500/5 to-transparent',
    },
    actions: [
      {
        label: 'Użytkownicy',
        desc: 'Zarządzaj kontami, rolami i hasłami',
        view: 'users' as SectionId,
        icon: Users,
      },
      {
        label: 'Operacje',
        desc: 'Przypisuj kurierów do nieprzydzielonych zadań',
        view: 'operations' as SectionId,
        icon: Activity,
      },
      {
        label: 'Routing',
        desc: 'Przeglądaj obliczone trasy przesyłek',
        view: 'routing' as SectionId,
        icon: Route,
      },
      {
        label: 'Dashboard',
        desc: 'Przegląd statystyk systemu',
        view: 'dashboard' as SectionId,
        icon: Shield,
      },
    ],
  },
};

export function HomeView({ role, userName, onNavigate }: HomeViewProps) {
  const { eyebrow, subtitle, accent, actions } = ROLE_CONFIG[role];

  return (
    <div className="mx-auto min-h-screen max-w-7xl px-4 pb-16 pt-28 sm:px-6 lg:px-8">
      <section className={`rounded-[2rem] border border-white/10 bg-gradient-to-br ${accent.gradient} p-8 backdrop-blur-xl sm:p-10`}>
        <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs uppercase tracking-[0.3em] ${accent.badge}`}>
          {eyebrow}
        </span>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
          Witaj, {userName || 'użytkowniku'}!
        </h1>
        <p className="mt-4 max-w-2xl text-base text-white/60 sm:text-lg">
          {subtitle}
        </p>
      </section>

      <section className={`mt-6 grid gap-4 sm:grid-cols-2 ${actions.length >= 3 ? 'lg:grid-cols-3' : ''} ${actions.length === 4 ? 'xl:grid-cols-4' : ''}`}>
        {actions.map(({ label, desc, view, icon: Icon }) => (
          <button
            key={view}
            onClick={() => onNavigate(view)}
            className="group flex flex-col rounded-[2rem] border border-white/10 bg-white/5 p-6 text-left backdrop-blur-xl transition-colors hover:bg-white/10"
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/10">
                <Icon className="h-6 w-6 text-white/70" />
              </div>
              <ArrowRight className="h-5 w-5 shrink-0 text-white/20 transition-transform group-hover:translate-x-1 group-hover:text-white/50" />
            </div>
            <p className="text-lg font-semibold">{label}</p>
            <p className="mt-1 text-sm text-white/50">{desc}</p>
          </button>
        ))}
      </section>

      {role === 'recipient' && (
        <section className="mt-6 rounded-[2rem] border border-white/10 bg-black/40 p-6 backdrop-blur-xl sm:p-8">
          <div className="flex items-center gap-3">
            <Package className="h-5 w-5 text-white/30" />
            <p className="text-sm text-white/50">
              Nie masz jeszcze przesyłki? Utwórz ją w zakładce <strong className="text-white/80">Przesyłki</strong> — dostaniesz etykietę PDF gotową do wydruku.
            </p>
          </div>
        </section>
      )}
    </div>
  );
}
