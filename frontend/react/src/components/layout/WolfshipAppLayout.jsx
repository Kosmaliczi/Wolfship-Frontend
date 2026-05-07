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
  return { ...auth, ...data, ...navigation, ...ui };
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
  trackingRequest,
  updateUser,
  users,
  loadShipments,
  loadUsers,
  cancelShipment,
}) {
  return (
    <div className="app-shell">
      {/* ── NAVIGATION ── */}
      <nav className="nav">
        <div className="nav-inner">
          {/* Logo */}
          <button type="button" onClick={() => onScrollToSection("home")} className="logo">
            <img src={favicon96} alt="Wolfship" />
            <span className="brand">
              <span className="name">WOLFSHIP</span>
              <span className="tag">Logistics Platform</span>
            </span>
          </button>

          {/* Primary nav links */}
          <div className="nav-actions">
            <button
              type="button"
              onClick={() => onScrollToSection("home")}
              className={`nav-item${activeSection === "home" ? " nav-item-active" : ""}`}
            >
              Start
            </button>
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onScrollToSection(item.id)}
                className={`nav-item${activeSection === item.id ? " nav-item-active" : ""}`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Auth actions */}
          <div className="nav-actions">
            {auth ? (
              <>
                <button
                  type="button"
                  onClick={() => onScrollToSection("account")}
                  className={`nav-item${activeSection === "account" ? " nav-item-active" : ""}`}
                  style={{ color: "var(--wf-w60)", fontSize: 11 }}
                >
                  {auth.email}
                </button>
                <BtnGhost onClick={logout}>Wyloguj</BtnGhost>
              </>
            ) : (
              <BtnGhost onClick={onGoToAuth}>Zaloguj się</BtnGhost>
            )}
          </div>
        </div>
      </nav>

      {/* ── MAIN CONTENT ── */}
      <main>
        {/* Global message banner */}
        {displayMsg && (
          <div className="app-container" style={{ paddingTop: 20 }}>
            <div className={`display-msg${displayMsg.toLowerCase().includes("błąd") || displayMsg.toLowerCase().includes("nie") ? " error" : " success"}`}>
              <Icon n="info" s={14} cls="icon-muted" />
              <span style={{ fontSize: 13 }}>{displayMsg}</span>
            </div>
          </div>
        )}

        {/* HOME */}
        {activeSection === "home" && (
          <HomeView isAdmin={isAdmin} onNavigate={onScrollToSection} isAuth={!!auth} />
        )}

        {/* DASHBOARD */}
        {auth && activeSection === "dashboard" && (
          <div className="app-container" style={{ paddingTop: 40, paddingBottom: 60 }}>
            <SectionHeader
              eyebrow="Widok operacyjny"
              title={PAGE_TITLES.dashboard}
              description="Centralny wgląd w kondycję procesu operacyjnego oraz kluczowe wskaźniki systemowe."
            />
            <DashboardView packages={shipments} />
          </div>
        )}

        {/* PACKAGES */}
        {auth && activeSection === "packages" && (
          <div className="app-container" style={{ paddingTop: 40, paddingBottom: 60 }}>
            <SectionHeader
              eyebrow="Operacje"
              title={PAGE_TITLES.packages}
              description="Rejestracja i obsługa przesyłek w jednolitym, kontrolowanym przebiegu pracy."
            />
            <PackagesView
              packages={shipments}
              onRefresh={loadShipments}
              onCreate={createShipment}
              onCancel={cancelShipment}
              busy={busy}
              trackingRequest={trackingRequest}
            />
          </div>
        )}

        {/* OPERATIONS */}
        {auth && activeSection === "operations" && (
          <div className="app-container" style={{ paddingTop: 40, paddingBottom: 60 }}>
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
              <p style={{ color: "var(--wf-err)", marginTop: 12, fontSize: 13 }}>{operationsError}</p>
            )}
          </div>
        )}

        {/* TRACKING */}
        {activeSection === "tracking" && (
          <div className="app-container" style={{ paddingTop: 40, paddingBottom: 60 }}>
            <SectionHeader
              eyebrow="Ścieżka dostawy"
              title={PAGE_TITLES.tracking}
              description="Śledzenie statusu i trasy przesyłek bez opuszczania głównego panelu operacyjnego."
            />
            <TrackingView request={trackingRequest} />
          </div>
        )}

        {/* USERS */}
        {auth && isAdmin && activeSection === "users" && (
          <div className="app-container" style={{ paddingTop: 40, paddingBottom: 60 }}>
            <SectionHeader
              eyebrow="Panel admina"
              title={PAGE_TITLES.users}
              description="Zarządzanie kontami i uprawnieniami zgodnie z polityką dostępu organizacji."
            />
            <UsersView
              users={users}
              onRefresh={loadUsers}
              onCreate={createUser}
              onUpdate={updateUser}
              onDelete={deleteUser}
              onGetById={getUserById}
              busy={busy}
            />
          </div>
        )}

        {/* ACCOUNT */}
        {auth && activeSection === "account" && (
          <div className="app-container" style={{ paddingTop: 40, paddingBottom: 60 }}>
            <SectionHeader
              eyebrow="Ustawienia"
              title={PAGE_TITLES.account}
              description="Konfiguracja zabezpieczeń i danych konta w wydzielonym obszarze ustawień."
            />
            <AccountView me={auth} onChangePassword={handleChangePassword} busy={busy} />
          </div>
        )}

        {/* AUTH */}
        {!auth && activeSection === "auth" && (
          <div className="app-container" style={{ paddingTop: 40, paddingBottom: 60 }}>
            <AuthPanel
              mode={authMode}
              setMode={onAuthModeChange}
              onLogin={login}
              onRegister={register}
              loading={authBusy}
              error={authError}
            />
          </div>
        )}
      </main>

      {/* ── FOOTER ── */}
      <footer className="app-footer">
        <span className="footer-text">© 2026 Wolfship — Logistics Platform</span>
        <div style={{ display: "flex", gap: 24, alignItems: "center" }}>
          <span className="footer-text">Tracking / Shipments / Operations</span>
        </div>
        <span className="footer-text" style={{ fontFamily: "var(--f-mono)" }}>v1.0.0</span>
      </footer>
    </div>
  );
}
