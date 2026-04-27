# Endpointy tylko dla COURIER

Lista endpointow wymagajacych roli `ROLE_COURIER`.

## Operations API (courier)

- `POST /api/v1/operations/scan`
- `GET /api/v1/operations/my-tasks`

## Uzycie przez frontend

Frontend wywoluje powyzsze endpointy w:

- `src/features/operations/hooks/useOperations.js`
- `src/features/operations/components/OperationsView.jsx`

## Dodatkowa uwaga

Sekcja operacyjna w UI jest filtrowana po rolach (nawigacja i widoki), ale ostateczna autoryzacja i tak jest egzekwowana po stronie backendu.
