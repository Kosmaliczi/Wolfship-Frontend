# Publiczne endpointy API

Lista endpointow publicznych (bez JWT), zgodnie z konfiguracja security backendu.

## Auth

- `POST /api/v1/auth/login`
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/refresh`

## Dokumentacja API

- `GET /v3/api-docs/**`
- `GET /swagger-ui/**`
- `GET /swagger-ui.html`

## Uwaga o niespójnosci

W `SecurityConfig` jest `permitAll` dla:

- `GET /api/v1/shipments/track/**`

Aktualnie nie znaleziono odpowiadajacego endpointu w kontrolerach (`ShipmentController` ma `GET /api/v1/shipments/{trackingNumber}`), wiec ten wpis wyglada na historyczny lub nieuzywany.
