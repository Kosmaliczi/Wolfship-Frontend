import { ArrowRight, LogIn, Package, Sparkles, Truck, Warehouse } from 'lucide-react';
import type { SectionId } from '../data';
import { heroMetrics } from '../data';

interface HeroProps {
  onNavigate: (view: SectionId) => void;
  onLogin: () => void;
}

export function Hero({ onNavigate, onLogin }: HeroProps) {
  const lead = {
    eyebrow: 'Publiczna platforma logistyczna',
    title: 'Śledź przesyłki i zarządzaj dostawami',
    description: 'Wolfship to profesjonalna platforma do zarządzania przesyłkami z śledzeniem real-time, zarządzaniem hubami i operacjami kurierów.',
    primary: { label: 'Śledź przesyłkę', view: 'tracking' as SectionId },
    secondary: { label: 'Zaloguj się', view: 'login' as SectionId },
  };
  return (
    <div className="min-h-screen pt-24 text-white">
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-2">
          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-10 lg:p-12">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/40 px-4 py-2 text-xs uppercase tracking-[0.35em] text-white/60">
              <Sparkles className="h-4 w-4" />
              {lead.eyebrow}
            </div>
            <h1 className="max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
              {lead.title}
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-7 text-white/70 sm:text-lg">
              {lead.description}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button
                onClick={() => onNavigate(lead.primary.view)}
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-black transition-transform hover:-translate-y-0.5"
              >
                <Package className="h-4 w-4" />
                {lead.primary.label}
              </button>
              <button
                onClick={onLogin}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-transparent px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                <LogIn className="h-4 w-4" />
                {lead.secondary.label}
              </button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            {heroMetrics.map((metric) => {
              const Icon = metric.icon;
              return (
                <div key={metric.label} className="rounded-[1.75rem] border border-white/10 bg-black/40 p-5 backdrop-blur-xl">
                  <div className="mb-4 flex items-center justify-between">
                    <Icon className="h-6 w-6 text-white/80" />
                    <span className="text-xs uppercase tracking-[0.3em] text-white/40">Wolfship</span>
                  </div>
                  <div className="text-3xl font-semibold">{metric.value}</div>
                  <div className="mt-2 text-sm text-white/60">{metric.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-[1.75rem] border border-white/10 bg-gradient-to-br from-emerald-500/10 via-emerald-500/5 to-transparent p-6 backdrop-blur-xl">
            <div className="mb-3 flex items-center gap-2 text-xs uppercase tracking-[0.35em] text-emerald-300">
              <Package className="h-4 w-4" />
              Dla odbiorcy
            </div>
            <h2 className="text-xl font-semibold">Śledź przesyłki</h2>
            <p className="mt-3 text-sm leading-6 text-white/65">Śledzenie przesyłek w real-time, historia dostawy, pobieranie etykiet i zarządzanie dostawami z poziomu panelu.</p>
          </div>

          <div className="rounded-[1.75rem] border border-white/10 bg-gradient-to-br from-blue-500/10 via-blue-500/5 to-transparent p-6 backdrop-blur-xl">
            <div className="mb-3 flex items-center gap-2 text-xs uppercase tracking-[0.35em] text-blue-300">
              <Truck className="h-4 w-4" />
              Dla kuriera
            </div>
            <h2 className="text-xl font-semibold">Zarządzaj dostawami</h2>
            <p className="mt-3 text-sm leading-6 text-white/65">Panel operacyjny, lista zadań, skany przesyłek, trasa dnia i obserwacja wydajności dostawy.</p>
          </div>

          <div className="rounded-[1.75rem] border border-white/10 bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent p-6 backdrop-blur-xl">
            <div className="mb-3 flex items-center gap-2 text-xs uppercase tracking-[0.35em] text-amber-300">
              <Warehouse className="h-4 w-4" />
              Dla admina
            </div>
            <h2 className="text-xl font-semibold">Kontrola systemu</h2>
            <p className="mt-3 text-sm leading-6 text-white/65">Zarządzanie użytkownikami, huby logistyczne, strefy dostawy, routing przesyłek i log aktywności.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
