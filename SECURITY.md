# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability, please report it privately through a GitHub private security advisory (or your license support channel). Do not open a public issue.

We take security seriously and will respond within 48 hours.

## Operator secrets

- **API Keys (`sk_...`):** Generate and revoke them under System Settings → Security. Plaintext keys are shown only once. If a key is compromised, roll or revoke it immediately.
- **Session Secrets:** `SESSION_SECRET` must be at least 32 characters in production. Changing it invalidates image tokens and in-flight Discord link tickets; Firebase login cookies stay valid.
- **Cloudflare R2 Keys:** Keep the bucket private. If credentials leak, revoke them in Cloudflare and update `R2_ACCESS_KEY_ID` / `R2_SECRET_ACCESS_KEY`.
- **Discord Secrets:** If `DISCORD_CLIENT_SECRET` or `DISCORD_BOT_TOKEN` leak, rotate them in the Discord Developer Portal.

Do not commit `.env` or service-account JSON. Runtime secrets belong in environment variables, Secret Manager, or Admin → System Settings.
