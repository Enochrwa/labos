# ADR 0006: Phone OTP and PIN authentication with rotating tokens

**Status:** Accepted (design Sprint 0; built Sprint 1)

**Context.** Many staff and patients have phones but not email. Passwords are weak and often shared.

**Decision.** Login with a phone number and a one-time code sent by SMS (provider abstraction with a console provider for development). Optional PIN for quick unlock on shared devices. 15-minute access JWTs, rotating refresh tokens with reuse detection, per-device sessions. Managers and owners add TOTP or passkeys. Codes and PINs are stored only as hashes (OTP with HMAC and pepper, PIN with Argon2id through `@node-rs/argon2`).

**Consequences.** SMS cost and abuse must be controlled (per-number and per-IP limits, spending alerts). A fallback channel (WhatsApp or email) can be added later behind the same interface.
