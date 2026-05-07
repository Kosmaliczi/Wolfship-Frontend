import { memo } from "react";

const FEATURES = [
  {
    num: "01",
    eyebrow: "Dashboard",
    title: "Pełna kontrola operacji",
    desc: "Dashboard pokazuje liczbę przesyłek, statusy i ryzyka operacyjne od razu po otwarciu aplikacji. Krytyczne statusy i alerty widoczne bez zbędnego klikania.",
    action: "dashboard",
    label: "Otwórz dashboard",
  },
  {
    num: "02",
    eyebrow: "Przesyłki",
    title: "Szybka obsługa paczek",
    desc: "Tworzenie, filtrowanie i anulowanie paczek w jednym miejscu bez przeładowań. Mniej kliknięć przy codziennej pracy, sprawna obsługa rosnącej liczby zleceń.",
    action: "packages",
    label: "Zarządzaj przesyłkami",
  },
  {
    num: "03",
    eyebrow: "Tracking",
    title: "Transparentny ślad dostawy",
    desc: "Po numerze przesyłki pokazujemy status, trasę i pełną historię zdarzeń. Szybkie odpowiedzi na pytania klienta i lepsza kontrola etapu dostawy.",
    action: "tracking",
    label: "Śledź przesyłkę",
  },
  {
    num: "04",
    eyebrow: "Operacje",
    title: "Zarządzanie kurierami",
    desc: "Skanowanie paczek, przypisywanie kurierów, przeglądanie zadań — wszystko w jednym panelu operacyjnym. Role admin i kurier z pełną separacją uprawnień.",
    action: "operations",
    label: "Panel operacyjny",
  },
];

export const HomeView = memo(function HomeView({ onNavigate, isAuth }) {
  return (
    <div>
      {/* ── HERO ── */}
      <section className="hero-wrap">
        <div className="hero-gradient" />
        <div className="hero-grid" />

        {/* Floating accent lines — decorative */}
        <div style={{
          position: "absolute", top: "20%", right: "8%",
          width: 1, height: 200,
          background: "linear-gradient(180deg, transparent, rgba(244,199,77,0.3), transparent)",
          pointerEvents: "none",
        }} />
        <div style={{
          position: "absolute", top: "35%", right: "18%",
          width: 1, height: 120,
          background: "linear-gradient(180deg, transparent, rgba(255,255,255,0.08), transparent)",
          pointerEvents: "none",
        }} />

        <div className="hero-content">
          <p className="hero-eyebrow">Wolfship — Logistics Platform</p>
          <h1 className="hero-title">
            Upraszczamy<br />
            <span>obsługę</span><br />
            przesyłek.
          </h1>
          <p className="hero-desc">
            Jeden panel do paczek, operacji, trackingów i kont.
            Czysty układ, szybka nawigacja i bez zbędnych ozdobników.
          </p>
          <div className="hero-ctas">
            {isAuth ? (
              <button
                className="btn btn-primary"
                onClick={() => onNavigate("dashboard")}
              >
                Dashboard →
              </button>
            ) : (
              <button
                className="btn btn-primary"
                onClick={() => onNavigate("auth")}
              >
                Zaloguj się →
              </button>
            )}
            <button
              className="btn btn-ghost"
              onClick={() => onNavigate("tracking")}
            >
              Śledź przesyłkę
            </button>
          </div>
        </div>
      </section>

      {/* ── STATS BAR ── */}
      <section style={{
        borderBottom: "1px solid var(--wf-w08)",
        background: "rgba(255,255,255,0.015)",
        padding: "28px 48px",
      }}>
        <div style={{
          maxWidth: 1280, margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 1,
        }}>
          {[
            { value: "21", label: "Endpointów API" },
            { value: "7",  label: "Statusów dostawy" },
            { value: "3",  label: "Typów ról" },
            { value: "∞",  label: "Przesyłek" },
          ].map((s) => (
            <div key={s.label} style={{
              padding: "20px 32px",
              borderRight: "1px solid var(--wf-w08)",
            }}>
              <div style={{
                fontFamily: "var(--f-display)",
                fontSize: 40,
                letterSpacing: "0.04em",
                color: "var(--wf-accent)",
                lineHeight: 1,
                marginBottom: 6,
              }}>
                {s.value}
              </div>
              <div style={{
                fontSize: 10,
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.14em",
                color: "var(--wf-w60)",
              }}>
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── FEATURE SECTIONS ── */}
      {FEATURES.map((f, i) => (
        <section key={f.num} className="feature-section">
          <div style={{ maxWidth: 1280, margin: "0 auto" }}>
            <div
              className="feature-row"
              style={i % 2 === 1 ? { direction: "rtl" } : {}}
            >
              {/* Label column */}
              <div style={{ direction: "ltr" }}>
                <div style={{
                  fontFamily: "var(--f-display)",
                  fontSize: 120,
                  lineHeight: 0.8,
                  color: "rgba(244,199,77,0.06)",
                  letterSpacing: "0.02em",
                  marginBottom: 8,
                  userSelect: "none",
                }}>
                  {f.num}
                </div>
                <p style={{
                  fontSize: 10,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.18em",
                  color: "var(--wf-accent)",
                  marginBottom: 12,
                }}>
                  {f.eyebrow}
                </p>
                <h3 style={{
                  fontFamily: "var(--f-display)",
                  fontSize: "clamp(28px, 3.5vw, 44px)",
                  letterSpacing: "0.04em",
                  textTransform: "uppercase",
                  color: "var(--wf-w100)",
                  lineHeight: 0.95,
                  marginBottom: 20,
                }}>
                  {f.title}
                </h3>
              </div>

              {/* Content column */}
              <div style={{ direction: "ltr", display: "flex", flexDirection: "column", justifyContent: "center", gap: 20 }}>
                <p style={{
                  fontSize: 15,
                  lineHeight: 1.8,
                  color: "var(--wf-w70)",
                  maxWidth: 520,
                }}>
                  {f.desc}
                </p>
                <div>
                  <button
                    className="btn btn-ghost"
                    onClick={() => onNavigate(f.action)}
                  >
                    {f.label} →
                  </button>
                </div>

                {/* Decorative card preview */}
                <div style={{
                  padding: "16px 20px",
                  background: "var(--wf-surface)",
                  border: "1px solid var(--wf-w08)",
                  borderLeft: "3px solid var(--wf-accent)",
                  maxWidth: 380,
                }}>
                  <div style={{
                    fontSize: 9,
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: "0.16em",
                    color: "var(--wf-w35)",
                    marginBottom: 8,
                  }}>
                    {f.eyebrow} Module
                  </div>
                  <div style={{
                    fontFamily: "var(--f-mono)",
                    fontSize: 12,
                    color: "var(--wf-w60)",
                    lineHeight: 1.8,
                  }}>
                    {f.action === "dashboard" && (
                      <>
                        <div>Dostarczone <span style={{ color: "#86efac" }}>↑ 82%</span></div>
                        <div>W transporcie <span style={{ color: "#93c5fd" }}>12</span></div>
                        <div>Anulowane <span style={{ color: "#fca5a5" }}>3</span></div>
                      </>
                    )}
                    {f.action === "packages" && (
                      <>
                        <div>WLF-20260507-A1B2 <span style={{ color: "#86efac" }}>DELIVERED</span></div>
                        <div>WLF-20260507-C3D4 <span style={{ color: "#93c5fd" }}>IN_TRANSIT</span></div>
                        <div>WLF-20260507-E5F6 <span style={{ color: "#fde68a" }}>CREATED</span></div>
                      </>
                    )}
                    {f.action === "tracking" && (
                      <>
                        <div style={{ color: "#86efac" }}>● DELIVERED</div>
                        <div style={{ color: "var(--wf-w60)" }}>● OUT_FOR_DELIVERY</div>
                        <div style={{ color: "var(--wf-w60)" }}>● IN_TRANSIT</div>
                      </>
                    )}
                    {f.action === "operations" && (
                      <>
                        <div>SCAN → <span style={{ color: "var(--wf-accent)" }}>OK</span></div>
                        <div>TASK PICKUP <span style={{ color: "#93c5fd" }}>IN_PROGRESS</span></div>
                        <div>COURIER LOCAL assigned</div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      ))}

      {/* ── BOTTOM CTA ── */}
      <section style={{
        padding: "80px 48px",
        textAlign: "center",
        borderTop: "1px solid var(--wf-w08)",
        background: "rgba(244,199,77,0.02)",
      }}>
        <p style={{
          fontFamily: "var(--f-display)",
          fontSize: "clamp(36px, 5vw, 64px)",
          letterSpacing: "0.04em",
          textTransform: "uppercase",
          color: "var(--wf-w100)",
          marginBottom: 20,
        }}>
          Gotowy do pracy?
        </p>
        <p style={{
          fontSize: 15,
          color: "var(--wf-w60)",
          marginBottom: 32,
          maxWidth: 460,
          margin: "0 auto 32px",
        }}>
          Zaloguj się i zacznij zarządzać przesyłkami, operacjami i zespołem kurierskim.
        </p>
        <button
          className="btn btn-primary"
          style={{ padding: "14px 36px", fontSize: 13 }}
          onClick={() => onNavigate(isAuth ? "dashboard" : "auth")}
        >
          {isAuth ? "Przejdź do Dashboard →" : "Zaloguj się →"}
        </button>
      </section>
    </div>
  );
});
