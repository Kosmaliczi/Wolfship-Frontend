# Endpointy tylko dla ADMIN

Lista endpointow wymagajacych roli `ROLE_ADMIN`.

## Users API (caly modul)

- `POST /api/v1/users`
- `GET /api/v1/users`
- `GET /api/v1/users/{id}`
- `PUT /api/v1/users/{id}`
- `DELETE /api/v1/users/{id}`

## Operations API (admin)

- `GET /api/v1/operations/unassigned-tasks`
- `POST /api/v1/operations/couriers`
- `GET /api/v1/operations/couriers/{courierId}`

## Uzycie przez frontend

Frontend wywoluje wszystkie powyzsze endpointy w:

- `src/features/users/hooks/useUsers.js`
- `src/features/operations/hooks/useOperations.js`
