import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useShipments } from "@/features/shipments/hooks/useShipments";
import { useUsers } from "@/features/users/hooks/useUsers";
import { AuthPanel } from "@/features/auth/components/AuthPanel";
import { DashboardView } from "@/features/dashboard/components/DashboardView";
import { PackagesView } from "@/features/shipments/components/PackagesView";
import { TrackingView } from "@/features/shipments/components/TrackingView";
import { UsersView } from "@/features/users/components/UsersView";
import { AccountView } from "@/features/account/components/AccountView";
import { HomeView } from "@/features/home/components/HomeView";
import { Icon } from "@/components/common/Icon";
import { BtnGhost } from "@/components/common/Button";
import { PAGE_TITLES } from "@/router/routes";
import favicon96 from "@/assets/favicon-96x96.png";

function SectionHeader({ eyebrow, title, description }) {
  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
      <div className="max-w-3xl space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-stone-500/35 bg-slate-950/80 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-slate-300">
          <span className="h-1.5 w-1.5 rounded-full bg-stone-400" />
          {eyebrow}
        </div>
        <h2 className="font-display text-3xl uppercase italic tracking-[0.08em] text-slate-100 md:text-4xl">
          {title}
        </h2>
        <p className="max-w-2xl text-sm leading-6 text-slate-400">{description}</p>
      </div>
    </div>
  );
}

export default function App() {
  const [activeSection, setActiveSection] = useState("home");
  const [authMode, setAuthMode] = useState("login");
  const [globalMsg, setGlobalMsg] = useState("");
  const mainRef = useRef(null);
  const sectionRefs = useRef({});

  const { auth, token, isAdmin, authBusy, authError, authorizedRequest, login, register, logout, changePassword } = useAuth();
  const { shipments, busy: shipBusy, error: shipError, load: loadShipments, create: createShipment, cancel: cancelShipment } = useShipments(authorizedRequest);
  const { users, busy: userBusy, error: userError, load: loadUsers, create: createUser, update: updateUser, remove: deleteUser } = useUsers(authorizedRequest, isAdmin);

  const busy = shipBusy || userBusy;
  const navItems = useMemo(
    () => [
      { id: "home", label: "Start", icon: "dashboard" },
      { id: "dashboard", label: "Dashboard", icon: "dashboard" },
      { id: "packages", label: "Paczki", icon: "package" },
      { id: "tracking", label: "Śledzenie", icon: "search" },
      ...(isAdmin ? [{ id: "users", label: "Użytkownicy", icon: "users" }] : []),
      { id: "account", label: "Konto", icon: "lock" },
    ],
    [isAdmin]
  );

  useEffect(() => {
    if (!token) return;
    loadShipments();
    loadUsers();
  }, [token, loadShipments, loadUsers]);

  useEffect(() => {
    const msg = shipError || userError;
    if (msg) setGlobalMsg(msg);
  }, [shipError, userError]);

  useEffect(() => {
    const root = mainRef.current;
    if (!root) return;

    let rafId = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
          const visible = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

          if (visible?.target?.id) {
            setActiveSection(visible.target.id);
          }
        });
      },
      {
        root,
        threshold: [0.2, 0.4, 0.6],
        rootMargin: "-15% 0px -55% 0px",
      }
    );

    navItems.forEach((item) => {
      const node = sectionRefs.current[item.id];
      if (node) observer.observe(node);
    });

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [navItems]);

  useEffect(() => {
    if (token) setActiveSection("home");
  }, [token]);

  const scrollToSection = (sectionId) => {
    const node = sectionRefs.current[sectionId];
    if (!node) return;

    setActiveSection(sectionId);
    node.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleChangePassword = (payload) => changePassword(payload, setGlobalMsg);

  if (!token) {
    return (
      <div className="min-h-screen bg-linear-to-b from-slate-950 via-zinc-900 to-stone-950 text-slate-100 p-6 font-sans">
        <AuthPanel mode={authMode} setMode={setAuthMode} onLogin={login} onRegister={register} loading={authBusy} error={authError} />
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-linear-to-b from-slate-950 via-zinc-900 to-stone-950 text-slate-100 font-sans">
      <nav className="shrink-0 border-b border-stone-500/35 bg-slate-950/80 backdrop-blur-xl z-50">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-6">
          <button type="button" onClick={() => scrollToSection("home")} className="flex items-center gap-3 text-left">
            <span className="flex h-13.5 w-13.5 items-center justify-center rounded-2xl border border-stone-500/40 bg-linear-to-br from-slate-950 to-stone-500 shadow-lg shadow-stone-500/20 transition-all">
              <img src={favicon96} alt="Wolfship" className="h-full w-full object-contain" />
            </span>
            <span>
              <span className="block font-display text-[16px] leading-tight tracking-wider text-slate-100">WOLFSHIP</span>
              <span className="block text-[8px] font-bold uppercase tracking-[0.28em] text-stone-400">Long Scroll Mode</span>
            </span>
          </button>

          <div className="hidden items-center gap-1 rounded-2xl border border-stone-500/25 bg-slate-950/60 p-1 md:flex">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-[13px] font-semibold transition-all ${
                  activeSection === item.id
                    ? "bg-stone-500/20 text-slate-100 shadow-inner shadow-stone-500/10"
                    : "text-slate-400 hover:bg-slate-900 hover:text-slate-100"
                }`}
              >
                <Icon n={item.icon} s={14} cls={activeSection === item.id ? "text-stone-300" : "text-slate-500"} />
                {item.label}
              </button>
            ))}
          </div>

          <BtnGhost onClick={logout}>Wyloguj</BtnGhost>
        </div>
      </nav>

      <main ref={mainRef} className="relative flex-1 overflow-y-auto scroll-smooth">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-20 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-stone-500/8 blur-2xl" />
          <div className="absolute top-1/3 -right-10 h-72 w-72 rounded-full bg-slate-500/8 blur-2xl" />
          <div className="absolute bottom-0 left-0 h-56 w-56 rounded-full bg-amber-500/8 blur-2xl" />
        </div>

        <div className="relative mx-auto max-w-7xl space-y-10 px-6 py-8 pb-20">
          {globalMsg && (
            <div className={`rounded-2xl border px-4 py-3 text-sm shadow-lg ${
              globalMsg.includes("zmienione")
                ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
                : "border-red-500/20 bg-red-500/10 text-red-300"
            }`}>
              <div className="flex items-start gap-2">
                <Icon n="info" s={14} cls="mt-0.5" />
                <span>{globalMsg}</span>
              </div>
            </div>
          )}

          <section
            id="home"
            ref={(node) => {
              sectionRefs.current.home = node;
            }}
            className="scroll-mt-8"
          >
            <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-stretch">
              <div className="relative overflow-hidden rounded-4xl border border-stone-500/35 bg-slate-900/65 p-8 shadow-xl shadow-black/20 backdrop-blur-xl md:p-10">
                <div className="absolute inset-0 bg-linear-to-br from-stone-500/10 via-transparent to-slate-500/10" />
                <div className="relative space-y-6">
                  <div className="inline-flex items-center gap-2 rounded-full border border-stone-500/35 bg-slate-950/80 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.24em] text-slate-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-stone-400" />
                    {PAGE_TITLES.home}
                  </div>
                  <div className="space-y-4">
                    <h1 className="max-w-3xl font-display text-5xl uppercase italic leading-[0.9] tracking-[0.08em] text-slate-50 md:text-7xl">
                      Jedna strona, <span className="inline-block animate-word-water">płynny</span> przelot przez panel.
                    </h1>
                    <p className="max-w-2xl text-sm leading-7 text-slate-300 md:text-base">
                      Zapomnij o przeładowaniach i zawiłej nawigacji. W naszym panelu każda sekcja to naturalny etap podróży, a Ty jesteś kapitanem, który płynnie steruje między nimi.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => scrollToSection("dashboard")}
                      className="inline-flex items-center gap-2 rounded-xl border border-stone-500/40 bg-stone-500/15 px-4 py-2.5 text-sm font-semibold text-slate-100 transition-all hover:bg-stone-500/25"
                    >
                      <Icon n="dashboard" s={14} />
                      Zobacz dashboard
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollToSection("tracking")}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-950/80 px-4 py-2.5 text-sm font-semibold text-slate-300 transition-all hover:border-stone-500/40 hover:text-slate-100"
                    >
                      <Icon n="search" s={14} />
                      Przejdź do śledzenia
                    </button>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="rounded-2xl border border-stone-500/25 bg-slate-950/70 p-4">
                      <p className="text-[10px] uppercase tracking-[0.18em] text-slate-500">Nawigacja</p>
                      <p className="mt-2 font-display text-2xl text-slate-100">Sticky</p>
                    </div>
                    <div className="rounded-2xl border border-stone-500/25 bg-slate-950/70 p-4">
                      <p className="text-[10px] uppercase tracking-[0.18em] text-slate-500">Przejścia</p>
                      <p className="mt-2 font-display text-2xl text-slate-100">Smooth</p>
                    </div>
                    <div className="rounded-2xl border border-stone-500/25 bg-slate-950/70 p-4">
                      <p className="text-[10px] uppercase tracking-[0.18em] text-slate-500">Tryb</p>
                      <p className="mt-2 font-display text-2xl text-slate-100">Long page</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid gap-6">
                <div className="rounded-4xl border border-stone-500/35 bg-slate-900/55 p-6 shadow-xl shadow-black/15 backdrop-blur-xl">
                  <SectionHeader
                    eyebrow="Sekcja startowa"
                    title="Wolfship - Wilk w owczej skórze"
                    description="Dzięki naszym usługom, Twoje przesyłki będą bezpieczne i zawsze na czas. Dołącz do grona zadowolonych klientów i pozwól nam zadbać o Twoje paczki!"
                  />
                </div>
                <div className="rounded-4xl border border-stone-500/35 bg-slate-900/55 p-6 shadow-xl shadow-black/15 backdrop-blur-xl">
                  <HomeView isAdmin={isAdmin} />
                </div>
              </div>
            </div>
          </section>

          <section
            id="dashboard"
            ref={(node) => {
              sectionRefs.current.dashboard = node;
            }}
            className="scroll-mt-8 space-y-6"
          >
            <SectionHeader
              eyebrow="Widok operacyjny"
              title={PAGE_TITLES.dashboard}
              description="Zestawienie najważniejszych wskaźników zachowuje się jak pełna sekcja strony, więc przejście do niej jest naturalne podczas scrollowania."
            />
            <DashboardView packages={shipments} />
          </section>

          <section
            id="packages"
            ref={(node) => {
              sectionRefs.current.packages = node;
            }}
            className="scroll-mt-8 space-y-6"
          >
            <SectionHeader
              eyebrow="Operacje"
              title={PAGE_TITLES.packages}
              description="Tabela przesyłek, filtr i modal tworzenia paczki zostały umieszczone w osobnej sekcji, żeby zachować rytm długiej strony."
            />
            <PackagesView packages={shipments} onRefresh={loadShipments} onCreate={createShipment} onCancel={cancelShipment} busy={busy} />
          </section>

          <section
            id="tracking"
            ref={(node) => {
              sectionRefs.current.tracking = node;
            }}
            className="scroll-mt-8 space-y-6"
          >
            <SectionHeader
              eyebrow="Ścieżka dostawy"
              title={PAGE_TITLES.tracking}
              description="Sekcja działa jak naturalny punkt kontroli w długiej nawigacji: pojawia się po paczkach i prowadzi do danych o trasie."
            />
            <TrackingView request={authorizedRequest} />
          </section>

          {isAdmin && (
            <section
              id="users"
              ref={(node) => {
                sectionRefs.current.users = node;
              }}
              className="scroll-mt-8 space-y-6"
            >
              <SectionHeader
                eyebrow="Panel admina"
                title={PAGE_TITLES.users}
                description="Administracyjne zarządzanie użytkownikami jest zorganizowane jako kolejny przystanek na stronie, bez przeładowywania kontekstu."
              />
              <UsersView users={users} onRefresh={loadUsers} onCreate={createUser} onUpdate={updateUser} onDelete={deleteUser} busy={busy} />
            </section>
          )}

          <section
            id="account"
            ref={(node) => {
              sectionRefs.current.account = node;
            }}
            className="scroll-mt-8 space-y-6"
          >
            <SectionHeader
              eyebrow="Ustawienia"
              title={PAGE_TITLES.account}
              description="Ostatnia sekcja długiej strony prowadzi do ustawień konta i kończy płynny przelot przez cały panel."
            />
            <AccountView me={auth} onChangePassword={handleChangePassword} busy={busy} />
          </section>
        </div>
      </main>
    </div>
  );
}