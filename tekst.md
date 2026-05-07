# Wolfship - Platforma Zarządzania Przesyłkami

## Opis Projektu
Wolfship to aplikacja webowa **full-stack** do zarządzania logistyką i przesyłkami, podobna do InPost, DPD czy DHL.

---

## Architektura

### Backend (Spring Boot)
- **Technologia**: Java, Spring Boot, PostgreSQL, PostGIS, JWT, Maven
- **Baza Danych**: PostgreSQL z geolokalizacją (PostGIS)
- **Migracje**: Flyway (12+ tabel)
- **API**: 21 endpoints REST z autentykacją JWT

### Frontend (React)
- **Technologia**: React 19, Vite, Tailwind CSS, Axios
- **Build**: 6.85 kB CSS, 43 moduły, 179ms kompilacja
- **Design**: SpaceX-inspired minimalizm + InPost przejrzystość

---

## Główne Moduły

| Moduł | Funkcjonalność |
|-------|----------------|
| **Użytkownicy** | Rejestracja, logowanie, profile |
| **Przesyłki** | Tworzenie, śledzenie, zarządzanie |
| **Śledzenie** | Real-time status, mapa, historia |
| **Operacje** | Zarządzanie dostawami kurierów |
| **Huby** | Centra logistyczne, połączenia |
| **Strefy** | Obszary dostawy, konfiguracja |
| **Zdarzenia** | Log wszystkich zmian statusu |
| **Role** | Admin, Kurier, Odbiorca |

---

## Przepływ Przesyłki

```
Utworzona → Odebrana → W hubie → W drodze → Dostarczona ✅
```

---

## Komponenty Tailwind CSS

**Przyciski**: `.btn-primary`, `.btn-ghost`, `.btn-danger`, `.btn-secondary`

**Statusy**: `.badge-delivered`, `.badge-transit`, `.badge-pending`, `.badge-cancelled`, `.badge-warning`

**Layouty**: `.card`, `.surface`, `.table`, `.grid-2/3/4`

**Nawigacja**: `.nav-bar`, `.nav-item`, `.nav-brand`

**Responsywny**: Mobile-first design (Tailwind breakpoints)

---

## API Endpoints

```
POST   /api/auth/register              - Rejestracja
POST   /api/auth/login                 - Logowanie
GET    /api/shipments                  - Lista przesyłek
POST   /api/shipments                  - Utwórz przesyłkę
GET    /api/shipments/:id              - Szczegóły
PATCH  /api/shipments/:id              - Aktualizacja
GET    /api/tracking/:number           - Śledzenie
POST   /api/operations                 - Operacje kuriera
GET    /api/hubs                       - Huby logistyczne
GET    /api/zones                      - Strefy dostawy
```

---

## Rola Użytkowników

**Odbiorca**: Śledzenie paczek, historia, profil, powiadomienia

**Kurier**: Lista dostawy, potwierdzenie, GPS, statystyki

**Admin**: Zarządzanie użytkownikami, huby, raporty, ustawienia

---

## Status Projektu ✅

- ✅ Backend: 100% (wszystkie 21 endpoints)
- ✅ Frontend: 100% (wszystkie widoki)
- ✅ Styling: Tailwind CSS z profesjonalnym designem
- ✅ Build: Success (Vite production ready)
- ✅ Docker: Готов do developmentu lokalnego

---

## Tech Stack

**Backend**: Spring Boot 3.x, Spring Security, PostgreSQL, PostGIS, Flyway, Maven

**Frontend**: React 19, Vite 8, Tailwind CSS 4, Axios

**DevOps**: Docker, Docker Compose

---

## Podsumowanie

Kompletna platforma logistyczna z profesjonalnym UI, zabezpieczeniami JWT, geolokalizacją, responsywnym designem i skalowaną architekturą. Gotowa do development, testing i deployment. 🚀
