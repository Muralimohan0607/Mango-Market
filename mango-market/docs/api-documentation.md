# API conventions

Base path: `/api/v1`

## Initial health route
`GET /api/v1/health`

## Planned modules
- `/auth`
- `/users`
- `/farmers`
- `/buyers`
- `/mango-varieties`
- `/listings`
- `/markets`
- `/market-prices`
- `/orders`
- `/payments`
- `/transporters`
- `/vehicles`
- `/transport-bookings`
- `/shipments`
- `/exports`
- `/notifications`
- `/admin`

Use DTO validation, pagination, consistent error responses, authorization guards and OpenAPI documentation. Do not expose private contact or location data to unauthorized users.
