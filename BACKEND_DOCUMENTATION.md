# 📚 Wolfship Backend - Dokumentacja

## Spis treści
1. [Przegląd architektury](#przegląd-architektury)
2. [Moduł Users](#moduł-users)
3. [Moduł Shipping](#moduł-shipping)
4. [Moduł Operations](#moduł-operations)
5. [Moduł Routing](#moduł-routing)
6. [Moduł Tracking](#moduł-tracking)
7. [Moduł Notifications](#moduł-notifications)
8. [Security](#security)
9. [Przepływ danych](#przepływ-danych)
10. [Podsumowanie](#podsumowanie)

---

## Przegląd Architektury

Backend Wolfship następuje warstwową architekturę heksagonalną z jasnym podziałem odpowiedzialności:

- **API Layer**: REST kontrolery z DTO
- **Application Layer**: Serwisy z logiką biznesową i obsługą zdarzeń
- **Domain Layer**: Encje, repozytoria i modele domenowe

**Moduły**: Users | Shipping | Operations | Routing | Tracking | Notifications | Security | Common

**Technologia**: 
- PostgreSQL + PostGIS (zapytania geograficzne)
- Spring Data JPA / Hibernate
- JWT Authentication
- Spring Events (Event-Driven Architecture)
- Flyway migrations

---

## 👥 Moduł Users

### AuthController
📍 Lokalizacja: `backend/src/main/java/com/example/backend/users/api/AuthController.java`

| Endpoint | Metoda HTTP | Opis |
|----------|-------------|------|
| `/api/v1/auth/login` | POST | Zalogowanie - zwraca JWT tokeny (access & refresh) |
| `/api/v1/auth/register` | POST | Rejestracja nowego użytkownika |
| `/api/v1/auth/refresh` | POST | Odświeżenie wygasłego access tokenu |
| `/api/v1/auth/change-password` | POST | Zmiana hasła przez zalogowanego użytkownika |
| `/api/v1/auth/logout` | POST | Wylogowanie i unieważnienie sesji |

### UserController
📍 Lokalizacja: `backend/src/main/java/com/example/backend/users/api/UserController.java`

| Endpoint | Metoda HTTP | Opis | Autoryzacja |
|----------|-------------|------|---|
| `/api/v1/users` | POST | Utworzenie nowego użytkownika | ADMIN |
| `/api/v1/users` | GET | Pobierz wszystkich użytkowników | ADMIN |
| `/api/v1/users/{id}` | GET | Pobierz szczegóły użytkownika po UUID | ADMIN |
| `/api/v1/users/{id}` | PUT | Edycja danych użytkownika (imię, email, itp.) | ADMIN |
| `/api/v1/users/{id}` | DELETE | Usunięcie/deaktywacja użytkownika (soft delete) | ADMIN |

### UserService
📍 Lokalizacja: `backend/src/main/java/com/example/backend/users/application/UserService.java`

**Odpowiedzialność**:
- Autentykacja użytkownika (login/logout)
- Rejestracja z przydzieleniem roli
- Operacje CRUD na użytkownikach
- Zarządzanie hasłami i zmiana hasła
- Odświeżanie JWT tokenów
- Walidacja użytkownika

### Database Models

**User Entity**:
- `id` (UUID, Primary Key)
- `email` (unique, required)
- `password` (hashed)
- `firstName`, `lastName`
- `forcePasswordChange` (boolean)
- `active` (soft delete flag)
- `roles` (Many-to-Many relationship)
- `createdAt`, `updatedAt` (audit timestamps)

**Role Entity**:
- `id` (UUID, Primary Key)
- `name` (enum: ADMIN, COURIER, USER)

**Enums**:
- `RoleName`: ADMIN, COURIER, USER

---

## 📦 Moduł Shipping

### ShipmentController
📍 Lokalizacja: `backend/src/main/java/com/example/backend/shipping/api/ShipmentController.java`

| Endpoint | Metoda HTTP | Opis | Autoryzacja |
|----------|-------------|------|---|
| `/api/v1/shipments` | POST | Utworzenie nowej wysyłki | Authenticated Users |
| `/api/v1/shipments` | GET | Pobranie wszystkich wysyłek użytkownika | Authenticated Users |
| `/api/v1/shipments/{trackingNumber}` | GET | Śledzenie wysyłki po numerze | Public |
| `/api/v1/shipments/{trackingNumber}` | DELETE | Anulowanie wysyłki (tylko dla nadawcy) | Authenticated Users |
| `/api/v1/shipments/{trackingNumber}/label` | GET | Pobranie etykiety PDF | Authenticated Users |

### Serwisy

**ShipmentService**
📍 Lokalizacja: `backend/src/main/java/com/example/backend/shipping/application/ShipmentService.java`

Odpowiedzialność:
- Tworzenie i zarządzanie wysyłkami
- Śledzenie wysyłek po numerze
- Generowanie etykiet wysyłkowych (PDF)
- Anulowanie/usuwanie wysyłek
- Pobieranie wysyłek użytkownika

**GeocodingService**
📍 Lokalizacja: `backend/src/main/java/com/example/backend/shipping/application/GeocodingService.java`

Odpowiedzialność:
- Konwersja adresów na współrzędne geograficzne (geocoding)
- Wykorzystywane do określenia strefy dostarczania

**LabelService**
📍 Lokalizacja: `backend/src/main/java/com/example/backend/shipping/application/LabelService.java`

Odpowiedzialność:
- Generowanie etykiet wysyłkowych PDF
- Upload/przechowywanie etykiet
- Pobieranie etykiet do ściągnięcia

### Database Models

**Shipment Entity**:
- `id` (UUID, Primary Key)
- `trackingNumber` (unique, required)
- `senderId` (Foreign Key to User)
- `courierId` (Foreign Key to Courier, optional)
- `senderAddress` (OneToOne FK to Address)
- `receiverAddress` (OneToOne FK to Address)
- `status` (enum: ShipmentStatus)
- `size` (enum: ShipmentSize)
- `price` (BigDecimal)
- `currency` (default: "PLN")
- `createdAt`, `updatedAt`
- **Indexes**: tracking number, sender ID, status

**Address Entity**:
- `id` (UUID, Primary Key)
- `fullName`, `email`, `phoneNumber`
- `street`, `houseNumber`, `apartmentNumber`
- `country` (default: "PL"), `city`, `zipCode`
- `coordinates` (PostGIS Point geometry)

**Enums**:
- `ShipmentStatus`: CREATED, IN_TRANSIT, DELIVERED, CANCELLED
- `ShipmentSize`: SMALL, MEDIUM, LARGE

---

## 🚚 Moduł Operations

### OperationsController
📍 Lokalizacja: `backend/src/main/java/com/example/backend/operations/api/OperationsController.java`

| Endpoint | Metoda HTTP | Opis | Autoryzacja |
|----------|-------------|------|---|
| `/api/v1/operations/scan` | POST | Skan/aktualizacja wysyłki podczas dostawy | COURIER |
| `/api/v1/operations/my-tasks` | GET | Pobierz zadania przydzielone kurierowi | COURIER |
| `/api/v1/operations/unassigned-tasks` | GET | Pobierz nieprzydzielone zadania dostarczania | ADMIN |
| `/api/v1/operations/couriers` | POST | Przydzielenie/rejestracja kuriera | ADMIN |
| `/api/v1/operations/couriers/{courierId}` | GET | Pobierz szczegóły kuriera | ADMIN |

### Serwisy

**OperationsService**
📍 Lokalizacja: `backend/src/main/java/com/example/backend/operations/application/OperationsService.java`

Odpowiedzialność:
- Rejestracja skanów wysyłek podczas dostawy
- Zarządzanie zadaniami kuriera (przydzielanie, pobieranie)
- Śledzenie postępu dostawy

**CourierService**
📍 Lokalizacja: `backend/src/main/java/com/example/backend/operations/application/CourierService.java`

Odpowiedzialność:
- Tworzenie i zarządzanie profilami kurierów
- Przydzielanie kurierów do tras
- Generowanie zadań dostarczania gdy trasy zostały obliczone
- Pobieranie informacji o kurierze

### Database Models

**Courier Entity**:
- `id` (UUID, Primary Key)
- `userId` (Foreign Key to User, unique)
- `courierType` (enum: CourierType)
- `zoneId` (Foreign Key to Zone, optional)
- `sourceHubId` (Foreign Key to Hub, optional)
- `targetHubId` (Foreign Key to Hub, optional)
- `active` (boolean)
- `createdAt`, `updatedAt`

**Task Entity**:
- `id` (UUID, Primary Key)
- `shipmentId` (Foreign Key to Shipment)
- `trackingNumber` (reference to shipment)
- `courier` (ManyToOne FK to Courier)
- `taskType` (enum: TaskType)
- `taskStatus` (enum: TaskStatus)
- `receiverEmail` (notification email)
- `sourceHubId`, `targetHubId` (route hubs)
- `sequenceOrder` (order in route)
- `createdAt`, `updatedAt`

**Enums**:
- `CourierType`: LOCAL, INTERCITY, INTERNATIONAL
- `TaskType`: PICKUP, DELIVERY
- `TaskStatus`: PENDING, IN_PROGRESS, COMPLETED, FAILED
- `TaskCompletionStatus`: SUCCESSFUL, FAILED

---

## 🗺️ Moduł Routing

### RoutingController
📍 Lokalizacja: `backend/src/main/java/com/example/backend/routing/api/RoutingController.java`

| Endpoint | Metoda HTTP | Opis | Autoryzacja |
|----------|-------------|------|---|
| `/api/v1/routing/shipments/{shipmentId}/route` | GET | Pobierz obliczoną trasę dla wysyłki | ADMIN |

### Serwisy

**RoutingService**
📍 Lokalizacja: `backend/src/main/java/com/example/backend/routing/application/RoutingService.java`

Odpowiedzialność:
- Obliczanie optymalnych tras między strefami
- Zapisywanie informacji o trasach
- Pobieranie tras dla wysyłek
- Integracja z Zone Resolver dla trasowania geograficznego

**ZoneResolverService**
📍 Lokalizacja: `backend/src/main/java/com/example/backend/routing/application/ZoneResolverService.java`

Odpowiedzialność:
- Konwersja współrzędnych geograficznych na strefy dostarczania
- Użycie PostGIS spatial queries
- Wsparcie dla detekcji granic strefy

**HubGraphService**
📍 Lokalizacja: `backend/src/main/java/com/example/backend/routing/application/graph/HubGraphService.java`

Odpowiedzialność:
- Budowanie grafu sieci hubów
- Obliczanie najkrótszych ścieżek między hubami
- Wsparcie dla wielokrokowego planowania tras

### Database Models

**Hub Entity**:
- `id` (UUID, Primary Key)
- `name` (required)
- `code` (unique, required)
- `location` (PostGIS Point geometry)

**Zone Entity**:
- `id` (UUID, Primary Key)
- `name` (required)
- `terytCode` (unique, required - Polish TERYT region code)
- `boundary` (PostGIS MultiPolygon geometry)
- `hub` (ManyToOne FK to Hub)

**ShipmentRoute Entity**:
- `id` (UUID, Primary Key)
- `shipmentId` (unique Foreign Key to Shipment)
- `sourceZone` (ManyToOne FK to Zone)
- `targetZone` (ManyToOne FK to Zone)
- `hubSequence` (ordered list of Hub IDs - defines route path)
- `status` (enum: RouteStatus)
- `createdAt`, `updatedAt`

**HubConnection Entity**:
- Reprezentuje połączenia między hubami w sieci

**Enums**:
- `RouteStatus`: PLANNED, IN_TRANSIT, COMPLETED

---

## 📍 Moduł Tracking

### TrackingController
📍 Lokalizacja: `backend/src/main/java/com/example/backend/tracking/api/TrackingController.java`

| Endpoint | Metoda HTTP | Opis | Autoryzacja |
|----------|-------------|------|---|
| `/api/v1/tracking/{trackingNumber}/history` | GET | Pobierz pełną historię śledzenia wysyłki | Public |

### Serwisy

**TrackingService**
📍 Lokalizacja: `backend/src/main/java/com/example/backend/tracking/application/TrackingService.java`

Odpowiedzialność:
- Rejestracja zdarzeń śledzenia na każdym etapie
- Pobieranie pełnej historii śledzenia
- Zarządzanie przejściami statusu śledzenia

### Database Models

**TrackingEvent Entity**:
- `id` (UUID, Primary Key)
- `shipmentId` (Foreign Key to Shipment)
- `trackingNumber` (reference to shipment tracking number)
- `status` (enum: TrackingStatus)
- `description` (event details, up to 500 chars)
- `location` (current location)
- `createdAt` (immutable timestamp)

**Enums**:
- `TrackingStatus`: CREATED, PICKED_UP, IN_TRANSIT, AT_HUB, OUT_FOR_DELIVERY, DELIVERED, FAILED, CANCELLED

---

## 📧 Moduł Notifications

### Serwisy

**NotificationService**

Email-based notification system

**EmailService**
📍 Lokalizacja: `backend/src/main/java/com/example/backend/notifications/infrastructure/EmailService.java`

Odpowiedzialność:
- Wysyłanie powiadomień email
- Powiadomienia o ukończeniu zadań
- Powiadomienia dla odbiorcy o dostarczeniu

**Enums**:
- `NotificationStatus`: PENDING, SENT, FAILED

---

## 🔒 Security

### Serwisy

**JwtService**
- Generowanie JWT tokenów
- Walidacja JWT tokenów

**CustomUserDetailsService**
- Ładowanie szczegółów bezpieczeństwa użytkownika do autentykacji

**CustomUserDetails**
- Principal object zawierający informacje autentykacji użytkownika

### Autoryzacja

System autoryzacji oparty na rolach:
- `@PreAuthorize` annotations na endpointach
- Rola bazowana na kontroli dostępu (Role-Based Access Control - RBAC)
- Role: ADMIN, COURIER, USER

---

## Przepływ danych

### Scenariusz 1: Tworzenie wysyłki

```
1. POST /api/v1/shipments (użytkownik)
   ↓
2. ShipmentController → ShipmentService.createShipment()
   ↓
3. GeocodingService konwertuje adresy na współrzędne
   ↓
4. TrackingNumberGenerator generuje unikatowy numer
   ↓
5. Publikacja ShipmentCreatedEvent
   ↓
6. RoutingService słucha zdarzeń i oblicza trasę
   ↓
7. CourierService tworzy zadania dostarczania z trasy
   ↓
8. TrackingService rejestruje początkowe zdarzenie śledzenia
   ↓
9. LabelService generuje etykietę PDF
   ↓
10. Odpowiedź zwraca szczegóły wysyłki + numer śledzenia
```

### Scenariusz 2: Dostarczanie przesyłki

```
1. POST /api/v1/operations/scan (kurier)
   ↓
2. OperationsController → OperationsService
   ↓
3. Task status aktualizuje się
   ↓
4. TrackingService rejestruje zdarzenie postępu
   ↓
5. Publikacja TaskUpdatedEvent
   ↓
6. NotificationService słucha i wysyła email
   ↓
7. EmailService wysyła powiadomienie do odbiorcy
   ↓
8. Odpowiedź potwierdza skan
```

### Scenariusz 3: Śledzenie wysyłki

```
1. GET /api/v1/tracking/{trackingNumber}/history
   ↓
2. TrackingController → TrackingService
   ↓
3. Pobieranie wszystkich TrackingEvent dla wysyłki
   ↓
4. Sortowanie po timestamp (najnowsze ostatnie)
   ↓
5. Zwrócenie kompletu zdarzeń z statusami, lokalizacjami, opisami
```

---

## Architektoniczne Wzorce

1. **Event-Driven Architecture** - Serwisy komunikują się poprzez Spring Events
2. **Listener Pattern** - Zdarzenia domenowe wyzwalają operacje cross-module
3. **Repository Pattern** - Abstrakcyjna warstwa dostępu do danych
4. **DTO Pattern** - Separacja API kontraktów od modeli domenowych
5. **Soft Deletes** - Użytkownicy i wysyłki używają flagi `active` zamiast hard delete
6. **Audit Trail** - Wszystkie encje śledzą `createdAt`, `updatedAt` timestamps
7. **Spatial Queries** - Integracja PostGIS do trasowania geograficznego
8. **Role-Based Access Control** - Endpointy chronione przez @PreAuthorize

---

## Podsumowanie

| Moduł | Ilość Endpointów | Główne Serwisy | Kluczowe Encje |
|-------|-----------------|-----------------|----------------|
| **Users** | 9 | UserService | User, Role |
| **Shipping** | 5 | ShipmentService, GeocodingService, LabelService | Shipment, Address |
| **Operations** | 5 | OperationsService, CourierService | Task, Courier |
| **Routing** | 1 | RoutingService, ZoneResolverService, HubGraphService | Hub, Zone, ShipmentRoute, HubConnection |
| **Tracking** | 1 | TrackingService | TrackingEvent |
| **Notifications** | — | NotificationService, EmailService | — |
| **Security** | — | JwtService, CustomUserDetailsService | — |
| **Common** | — | GlobalExceptionHandler | — |

**Razem: 21 endpointów REST**

### Technologia

- **Database**: PostgreSQL z PostGIS extension (geometry queries)
- **ORM**: Spring Data JPA z Hibernate
- **Authentication**: JWT tokens (access + refresh)
- **Authorization**: Role-based (ADMIN, COURIER, USER)
- **Migration**: Flyway (V1__...V12__ SQL scripts)
- **Soft Delete**: @SQLDelete i @SQLRestriction annotations
- **PDF Generation**: LabelService dla etykiet wysyłkowych
- **Geocoding**: Integracja usługi geocodingu
- **Event Publishing**: Spring ApplicationEventPublisher

---

**Dokument stworzony**: May 6, 2026
**Projekt**: Wolfship - System zarządzania wysyłkami i dostarczaniem
