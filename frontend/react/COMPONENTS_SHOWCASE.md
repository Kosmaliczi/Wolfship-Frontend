# Wolfship — Komponenty UI (minimalistyczne, przystępne)

Poniżej — kompletne przykłady komponentów gotowe do kopii i wklejenia do views/komponentów.

---

## 1. Przyciski

### Primary Button (CTA, akcje główne)
```jsx
import { BtnPrimary } from "@/components/common/Button";

export function Example() {
  return (
    <BtnPrimary onClick={() => console.log("Clicked!")}>
      Wyślij paczkę
    </BtnPrimary>
  );
}
```
**CSS:** `.btn.btn-primary` — kolor `--primary` (#0b66ff), biały tekst, hover → przyciemnienie.

---

### Ghost Button (Secondary, neutralne akcje)
```jsx
import { BtnGhost } from "@/components/common/Button";

export function Example() {
  return (
    <>
      <BtnGhost onClick={() => {}}>Anuluj</BtnGhost>
      <BtnGhost small onClick={() => {}}>Małe</BtnGhost>
    </>
  );
}
```
**CSS:** `.btn.btn-ghost` — transparent z subtelnym obramowaniem, tekst `--text`.

---

### Danger Button (akcje niebezpieczne — usuń, anuluj przesyłkę)
```jsx
import { BtnDanger } from "@/components/common/Button";

export function Example() {
  return (
    <BtnDanger onClick={() => console.log("Delete!")}>
      Usuń paczkę
    </BtnDanger>
  );
}
```
**CSS:** `.btn.btn-danger` — tło `--danger` (#e53e3e), biały tekst.

---

## 2. Inputy i Formularze

### Text Input
```jsx
import { TextInput, FieldLabel } from "@/components/common/FormControls";

export function Example() {
  return (
    <div>
      <FieldLabel>Nazwa odbiorcy</FieldLabel>
      <TextInput placeholder="Jan Kowalski" />
    </div>
  );
}
```
**CSS:** `.input` — białe tło, subtelny border, padding 10px 12px, focus → outline 2px solid rgba(11,102,255,0.16).

---

### Select Input
```jsx
import { SelectInput } from "@/components/common/FormControls";

export function Example() {
  return (
    <div>
      <FieldLabel>Rozmiar paczki</FieldLabel>
      <SelectInput>
        <option value="S">Mały (S)</option>
        <option value="M">Średni (M)</option>
        <option value="L">Duży (L)</option>
      </SelectInput>
    </div>
  );
}
```
**CSS:** `.select` — własny styling (remove default appearance), chevron ikona z `.select-icon`.

---

## 3. Karty i Powierzchnie

### Surface / Card
```jsx
export function PackageCard({ pkg }) {
  return (
    <div className="surface">
      <h3 className="text-title">{pkg.tracking}</h3>
      <p className="text-muted">Od: {pkg.sender}</p>
      <p className="text-muted">Do: {pkg.recipient}</p>
      <div style={{ marginTop: 12 }}>
        <Badge status={pkg.status} />
      </div>
    </div>
  );
}
```
**CSS:** `.surface` — białe tło, zaokrąglone rogi (8px), cień `--shadow`, padding 12px.

---

### Surface Strong (Header sekcji)
```jsx
export function SectionCard() {
  return (
    <div className="surface-strong">
      <h2 className="text-title">Przesyłki dzisiaj</h2>
      <p className="text-muted">Liczba: 42 | Średnia waga: 2.1 kg</p>
    </div>
  );
}
```
**CSS:** `.surface-strong` — jasne tło (#f2f4f7), brak cienia.

---

## 4. Ikony i Badge

### Badge (status przesyłki)
```jsx
import { Badge } from "@/components/common/Badge";

export function Example() {
  return (
    <div style={{ display: "flex", gap: 8 }}>
      <Badge status="delivered" />
      <Badge status="transit" />
      <Badge status="pending" />
      <Badge status="cancelled" />
    </div>
  );
}
```
**CSS:** `.badge-delivered`, `.badge-transit`, `.badge-pending`, `.badge-warehouse`, `.badge-cancelled`, `.badge-unknown` — różne warianty kolorów + tekst.

---

### Ikona
```jsx
import { Icon } from "@/components/common/Icon";

export function Example() {
  return (
    <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
      <Icon n="package" s={24} />
      <Icon n="check" s={20} cls="icon-muted" />
      <Icon n="search" s={16} />
    </div>
  );
}
```
**CSS:** `.icon` — inline-block, flex: none. Klasy: `icon-muted` zmienia kolor na `--muted`.

---

## 5. Progress Bar

### Progress
```jsx
import { ProgressBar } from "@/components/common/ProgressBar";

export function Example() {
  return (
    <div>
      <p className="text-muted" style={{ marginBottom: 8 }}>Postęp wysyłki</p>
      <ProgressBar pct={65} />
    </div>
  );
}
```
**CSS:** `.progress-track` + `.progress-fill` — gradient niebieski, animacja 0.4s.

---

## 6. Navigacja i Header

### App Header (wbudowany w `WolfshipAppLayout`)
```jsx
// W WolfshipAppLayout (już zaimplementowane):
<nav className="nav">
  <div className="nav-inner">
    <button className="logo">
      <img src={favicon96} alt="Wolfship" />
      <span className="brand">
        <span className="name">WOLFSHIP</span>
        <span className="tag">Operations / logistics</span>
      </span>
    </button>
    <div className="nav-actions">
      {/* nav-item buttons */}
    </div>
  </div>
</nav>
```
**CSS:** `.nav` — `.nav-inner` flexbox, `.logo` flex gap 12, `.nav-actions` flex gap 8.

---

## 7. Typografia

### Nagłówki i Tekst
```jsx
export function Example() {
  return (
    <div>
      <h2 className="text-title">Tytuł sekcji</h2>
      <p className="text-value">Ważna wartość: 42 pakietów</p>
      <p className="text-muted">Tekst poboczny, wyjaśniający</p>
    </div>
  );
}
```
**CSS:**
- `.text-title` — font-weight 600, font-size 1.05rem, color `--text`.
- `.text-value` — font-weight 700, color `--text`.
- `.text-muted` — color `--muted`, font-size 0.9rem.

---

## 8. Form Label
```jsx
<label className="form-label">Liczba paczek</label>
<input className="input" type="number" min="1" />
```
**CSS:** `.form-label` — display block, font-size 0.9rem, color `--muted`, margin-bottom 6px.

---

## 9. Kontenery i Layout

### App Container
```jsx
<div className="app-container">
  {/* Zawartość sekcji — max-width 1100px, center, padding */}
</div>
```
**CSS:** `.app-container` — max-width 1100px, margin auto, padding 0 20px.

---

## 10. Pełny przykład: Widok listy przesyłek
```jsx
import { BtnPrimary, BtnGhost } from "@/components/common/Button";
import { SectionHeader } from "@/components/layout/SectionHeader";
import { Badge } from "@/components/common/Badge";
import { Icon } from "@/components/common/Icon";

export function PackagesExample() {
  const packages = [
    { id: 1, tracking: "WS123456", sender: "Jan Kowalski", recipient: "Piotr Nowak", status: "delivered" },
    { id: 2, tracking: "WS123457", sender: "Maria Lewandowska", recipient: "Anna Zielińska", status: "transit" },
  ];

  return (
    <>
      <SectionHeader
        eyebrow="Operacje"
        title="Przesyłki"
        description="Zarządzaj i śledź wszystkie packi w jednym miejscu."
      />
      <div style={{ marginTop: 20, display: "grid", gap: 12 }}>
        {packages.map((pkg) => (
          <div key={pkg.id} className="surface" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <p className="text-value">{pkg.tracking}</p>
              <p className="text-muted">{pkg.sender} → {pkg.recipient}</p>
              <Badge status={pkg.status} />
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <BtnGhost small onClick={() => console.log("Details")}>
                <Icon n="search" s={14} />
              </BtnGhost>
              <BtnGhost small onClick={() => console.log("Download label")}>
                <Icon n="download" s={14} />
              </BtnGhost>
            </div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 20 }}>
        <BtnPrimary onClick={() => console.log("New package")}>
          <Icon n="plus" s={16} />
          Nowa przesyłka
        </BtnPrimary>
      </div>
    </>
  );
}
```

---

## Notatki na temat stanu focus/hover

- **Button `.btn:hover`** → `filter: brightness(.95)` (lekkie przyciemnienie).
- **Button `.btn:disabled`** → `opacity: .6; cursor: not-allowed`.
- **Input `.input:focus`** → `outline: 2px solid rgba(11,102,255,0.16)`.
- **Select `.select:focus`** → `outline: 2px solid rgba(11,102,255,0.16)`.

---

## Dostępność (a11y)

1. Wszystkie przyciski z tekstem — nie potrzebują `aria-label`.
2. Ikony samodzielne (bez tekstu) → dodaj `aria-label` do przycisku.
3. Formularz → `<label>` zawsze powiązana z `<input>` (attrybut `for` i `id`).
4. Kolory statusu samo nie wystarczają — zawsze dodaj tekst (np. "Dostarczona").

---

## Następne kroki

- [ ] Zintegrować `DESIGN_TOKENS.md` i `COMPONENTS_SHOWCASE.md` z dokumentacją projektu.
- [ ] Dodać global CSS dla `focus-visible` (a11y — outline na tab-focus).
- [ ] Opcjonalnie: Storybook lub komponent library showcase (bez dodatkowych dependencji).
- [ ] Testy E2E dla interakcji (przyciski, formularze, nawigacja).
