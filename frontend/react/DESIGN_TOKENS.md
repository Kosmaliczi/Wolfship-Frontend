Design tokens i wzorce komponentów — minimalistyczny system dla Wolfship

Cel: prosty, czytelny zestaw tokenów i gotowych wzorców komponentów do dalszej implementacji.

1) Tokeny
- Kolory:
  - --bg: #f6f7f9 (aplikacja)
  - --surface: #ffffff (karta / surface)
  - --surface-strong: #f2f4f7 (header / nav)
  - --text: #0f1724 (główny tekst)
  - --muted: #6b7280 (tekst poboczny)
  - --primary: #0b66ff (akcent, CTA)
  - --primary-contrast: #ffffff (tekst na CTA)
  - --danger: #e53e3e
- Typografia:
  - Base font-family: Inter, system-ui...
  - Scale: base 16px; small 13px; large 20–24px
  - Weights: 400 (regular), 600 (semibold), 700 (bold)
- Spacing / sizing:
  - --gap: 12px (między-elementowy)
  - Border radius: 8px
- Cienie:
  - --shadow: 0 8px 20px rgba(15,23,42,0.06)

2) Klasy podstawowe (exportowane w `uiFragments.js`)
- `surface` / `surface-strong` — białe karty i headery
- `text-title`, `text-value`, `text-muted` — typografia
- `btn` — podstawowa struktura przycisku
- `btn-primary` — kolor CTA (`--primary`)
- `btn-ghost` — neutralny, obramowany
- `btn-danger` — akcje niebezpieczne
- `input`, `select` — polskie form controls
- `badge-*` — warianty statusów

3) Wzorce komponentów (JSX)

- Primary button

```jsx
<button className="btn btn-primary"> 
  <span className="btn-content">Wyślij</span>
</button>
```

- Ghost / Secondary

```jsx
<button className="btn btn-ghost"> 
  <span className="btn-content">Anuluj</span>
</button>
```

- Danger

```jsx
<button className="btn btn-danger"> 
  <span className="btn-content">Usuń</span>
</button>
```

- Input

```jsx
<label className="form-label">Adres odbiorcy
  <input className="input" placeholder="Imię Nazwisko" />
</label>
```

- Card / Surface

```jsx
<div className="surface">
  <h3 className="text-title">Nagłówek</h3>
  <p className="text-muted">Krótki opis karty</p>
</div>
```

- Header / Navbar

```jsx
<nav className="nav">
  <div className="nav-inner">
    <div className="logo"> ... </div>
    <div className="nav-actions"> ... </div>
  </div>
</nav>
```

4) Interakcje i stany
- Hover na `.btn` → lekkie przyciemnienie / filter: brightness(.95)
- Focus dla `.input` → outline: 2px solid rgba(11,102,255,0.16) (subtelny, widoczny)
- Disabled → opacity: .6, cursor: not-allowed

5) Dostępność
- Wszystkie przyciski powinny mieć `aria-label` gdy to konieczne
- Kontrast: CTA na `--primary` + `--primary-contrast` daje dobry kontrast

6) Dalsze kroki
- Zaimplementować zestaw ikon/spacing w Storybook lub dokumentacji komponentów
- Ujednolicić formularze (komponenty `Field`, `Input`, `Select`) by obsługiwały błędy i stany loading

Plik powstały jako punkt startowy — mogę teraz:
- Wygenerować przykładowy `components.md` z kodem i screenshotami (jeśli chcesz); lub
- Dokończyć drobne wizualne dopracowania w kodzie (focus, hover, spacing) i uruchomić podgląd deva.
