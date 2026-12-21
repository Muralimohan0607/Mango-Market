# Security checklist

- Hash passwords using Argon2id or bcrypt with appropriate parameters.
- Use short-lived access tokens and rotating refresh tokens.
- Apply role and resource-level authorization on the server.
- Rate-limit login, OTP and sensitive endpoints.
- Validate uploads and use private object storage where appropriate.
- Verify payment webhooks and make handlers idempotent.
- Never trust client-side order totals or stock values.
- Use transactions and row locking/reservations for inventory.
- Keep audit logs for admin and financial actions.
- Encrypt secrets and sensitive data in transit and at rest.
- Restrict location visibility and retention.
- Back up databases and test recovery.
- Do not store raw card details or OTPs.
