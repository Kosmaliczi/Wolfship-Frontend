/* eslint-disable react-refresh/only-export-components */
import { AuthPanel } from "@/features/auth/components/AuthPanel";
import { DashboardView } from "@/features/dashboard/components/DashboardView";
import { HomeView } from "@/features/home/components/HomeView";
import { OperationsView } from "@/features/operations/components/OperationsView";
import { PackagesView } from "@/features/shipments/components/PackagesView";
import { TrackingView } from "@/features/shipments/components/TrackingView";
import { UsersView } from "@/features/users/components/UsersView";
import { AccountView } from "@/features/account/components/AccountView";
import { BtnGhost } from "@/components/common/Button";
import { Icon } from "@/components/common/Icon";
import { PAGE_TITLES } from "@/router/routes";
import { SectionHeader } from "@/components/layout/SectionHeader";
import favicon96 from "@/assets/favicon-96x96.png";

export function buildWolfshipLayoutProps({ auth, data, navigation, ui }) {
  return {
    ...auth,
    ...data,
    ...navigation,
    ...ui,
  };
}

export function WolfshipAppLayout({
  activeSection,
  auth,
  authBusy,
  authError,
  authMode,
  busy,
  createShipment,
  createUser,
  deleteUser,
  displayMsg,
  getCourierById,
  getUserById,
  handleChangePassword,
  isAdmin,
  isCourier,
  login,
  logout,
  myTasks,
  navItems,
  onAuthModeChange,
  onGoToAuth,
  operationsBusy,
  operationsError,
  assignCourier,
  scanShipment,
  loadMyTasks,
  loadUnassignedTasks,
  register,
  onScrollToSection,
  unassignedTasks,
  courier,
  shipments,
  theme,
  toggleTheme,
  trackingRequest,
  updateUser,
  users,
  loadShipments,
  loadUsers,
  cancelShipment,
}) {
  return (
    <div className="theme-shell flex h-screen flex-col overflow-hidden bg-[radial-gradient(circle_at_top,rgba(161,161,170,0.16),transparent_38%),linear-gradient(180deg,#050505_0%,#111111_45%,#050505_100%)] font-sans text-slate-100">
      <nav className="z-50 shrink-0 border-b border-slate-700/70 bg-slate-950/85">
        <div className="flex h-16 w-full items-center justify-between gap-4 px-4 md:px-8 xl:px-10">
          <button type="button" onClick={() => onScrollToSection("home")} className="flex items-center gap-3 text-left">
            <span className="flex h-13.5 w-13.5 items-center justify-center rounded-2xl border border-slate-400/35 bg-gradient-to-br from-slate-950 to-slate-600/35 shadow-lg shadow-slate-500/20 transition-all">
              <img src={favicon96} alt="Wolfship" className="h-full w-full object-contain" />
            </span>
            <span>
              <span className="block font-display text-[24px] leading-tight tracking-wider text-slate-100">WOLFSHIP</span>
              <span className="block text-[8px] font-semibold uppercase tracking-[0.28em] text-slate-300/85">Control Interface</span>
            </span>
          </button>

          <div className="hidden items-center gap-1 rounded-2xl border border-slate-700/70 bg-slate-950/65 p-1 md:flex">
            <button
              type="button"
              onClick={() => onScrollToSection("home")}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-[13px] font-semibold transition-transform duration-200 hover:-translate-y-0.5 ${
                activeSection === "home"
                  ? "bg-slate-500/20 text-slate-100"
                  : "text-slate-300"
              }`}
            >
              <Icon n="dashboard" s={14} cls={activeSection === "home" ? "text-slate-200" : "text-slate-500"} />
              Start
            </button>
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onScrollToSection(item.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-[13px] font-semibold transition-transform duration-200 hover:-translate-y-0.5 ${
                  activeSection === item.id
                    ? "bg-slate-500/20 text-slate-100"
                    : "text-slate-300"
                }`}
              >
                <Icon n={item.icon} s={14} cls={activeSection === item.id ? "text-slate-200" : "text-slate-500"} />
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <BtnGhost onClick={toggleTheme}>
              <Icon n={theme === "dark" ? "sun" : "moon"} s={14} />
              {theme === "dark" ? "Tryb jasny" : "Tryb ciemny"}
            </BtnGhost>
            {auth ? (
              <BtnGhost onClick={logout}>Wyloguj</BtnGhost>
            ) : (
              <BtnGhost onClick={onGoToAuth}>Zaloguj się</BtnGhost>
            )}
          </div>
        </div>
      </nav>

      <main className="flex-1 overflow-y-auto">
        <div className="w-full px-4 py-8 pb-20 md:px-8 xl:px-10">
          {displayMsg && (
            <div className={`rounded-2xl border px-4 py-3 text-sm shadow-lg ${
              displayMsg.includes("zmienione")
                ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
                : "border-red-500/20 bg-red-500/10 text-red-300"
            }`}>
              <div className="flex items-start gap-2">
                <Icon n="info" s={14} cls="mt-0.5" />
                <span>{displayMsg}</span>
              </div>
            </div>
          )}

          {activeSection === "home" && <HomeView isAdmin={isAdmin} />}

          {auth && activeSection === "dashboard" && (
            <section className="space-y-6">
              <SectionHeader
                eyebrow="Widok operacyjny"
                title={PAGE_TITLES.dashboard}
                description="Centralny wglad w kondycje procesu operacyjnego oraz kluczowe wskazniki systemowe."
              />
              <DashboardView packages={shipments} />
            </section>
          )}

          {auth && activeSection === "packages" && (
            <section className="space-y-6">
              <SectionHeader
                eyebrow="Operacje"
                title={PAGE_TITLES.packages}
                description="Rejestracja i obsluga przesylek w jednolitym, kontrolowanym przebiegu pracy."
              />
              <PackagesView packages={shipments} onRefresh={loadShipments} onCreate={createShipment} onCancel={cancelShipment} busy={busy} trackingRequest={trackingRequest} />
            </section>
          )}

          {auth && activeSection === "operations" && (
            <section className="space-y-6">
              <SectionHeader
                eyebrow="Wykonanie zadań"
                title={PAGE_TITLES.operations}
                description="Obsługa endpointów operacyjnych: skanowanie, zadania oraz zarządzanie kurierami."
              />
              <OperationsView
                isAdmin={isAdmin}
                isCourier={isCourier}
                busy={operationsBusy}
                myTasks={myTasks}
                unassignedTasks={unassignedTasks}
                courier={courier}
                onLoadMyTasks={loadMyTasks}
                onLoadUnassignedTasks={loadUnassignedTasks}
                onScanShipment={scanShipment}
                onAssignCourier={assignCourier}
                onGetCourierById={getCourierById}
              />
              {operationsError && (
                <p className="text-sm text-red-300">{operationsError}</p>
              )}
            </section>
          )}

          {activeSection === "tracking" && (
            <section className="space-y-6">
              <SectionHeader
                eyebrow="Ścieżka dostawy"
                title={PAGE_TITLES.tracking}
                description="Sledzenie statusu i trasy przesylek bez opuszczania glownego panelu operacyjnego."
              />
              <TrackingView request={trackingRequest} />
            </section>
          )}

          {auth && isAdmin && activeSection === "users" && (
            <section className="space-y-6">
              <SectionHeader
                eyebrow="Panel admina"
                title={PAGE_TITLES.users}
                description="Zarzadzanie kontami i uprawnieniami zgodnie z polityka dostepu organizacji."
              />
              <UsersView users={users} onRefresh={loadUsers} onCreate={createUser} onUpdate={updateUser} onDelete={deleteUser} onGetById={getUserById} busy={busy} />
            </section>
          )}

          {auth && activeSection === "account" && (
            <section className="space-y-6">
              <SectionHeader
                eyebrow="Ustawienia"
                title={PAGE_TITLES.account}
                description="Konfiguracja zabezpieczen i danych konta w wydzielonym obszarze ustawien."
              />
              <AccountView me={auth} onChangePassword={handleChangePassword} busy={busy} />
            </section>
          )}

          {!auth && activeSection === "auth" && (
            <section className="space-y-6">
              <SectionHeader
                eyebrow="Autoryzacja"
                title={PAGE_TITLES.auth}
                description="Zaloguj się lub zarejestruj, aby uzyskać dostęp do funkcji wymagających konta."
              />
              <AuthPanel mode={authMode} setMode={onAuthModeChange} onLogin={login} onRegister={register} loading={authBusy} error={authError} />
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
