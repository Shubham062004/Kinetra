# Security

The API rejects invalid request shapes and unsafe MongoDB operator keys, applies Helmet, and restricts configured browser origins. Native clients can omit Origin. Private responses use `no-store`. Auth endpoints have IP and email rate limits. AI endpoints have per-user minute and daily limits.

Passwords use bcrypt cost 12. JWTs use HS256 and expire after seven days. Each authenticated request checks the account session version. A password change or reset advances that version and invalidates older sessions. Native session tokens use SecureStore. Web uses browser storage. A rejected session clears auth and private query caches. Reset codes are hashed, expire after ten minutes and allow at most five wrong attempts. Resend waits at least 60 seconds. Forgot-password gives the same response for unknown email.

Database reads use the authenticated account ID. A regression test checks that reading one user's plan cannot populate another user's diet response. Account deletion removes the user, workout sessions, stats and diet plans from the application database. The initiating device clears indexed coach messages and queued workouts for that account.

Set backend secrets on the hosting platform and public client values in the Expo build environment. Google verifies sign-in tokens against configured client IDs. [Deployment](DEPLOYMENT.md) · [Privacy draft](legal/privacy-policy.md)
