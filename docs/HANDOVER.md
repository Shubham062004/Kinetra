# Kinetra handover

Use Node.js 22. Follow the [README](../README.md) for both packages. Run tests with Jest in isolated MongoDB and Expo fixtures. For phone checks against a local backend, set the mobile API URL to the computer's reachable LAN address before starting Expo Go.

Deploy from the full repository layout as described in [Deployment](DEPLOYMENT.md). Record the exact Git tag, backend environment, EAS profile and database migration status for every release. Roll back through the hosting provider to a tested compatible commit. Confirm data and schema compatibility before rolling back application code. Restore a database backup only after checking that it preserves the data you need.

## Rotate credentials

| Credential | Procedure |
|---|---|
| JWT_SECRET | Generate a fresh value on a trusted machine and update the backend environment. Redeploy all backend instances together and expect existing sessions to require sign-in again. |
| MongoDB password | Create or rotate a scoped Atlas credential. Update the connection string, redeploy, verify the deep health check, and remove the superseded credential. |
| GEMINI_API_KEY | Create a replacement key, update the server variable, verify a benign test request with synthetic data, and revoke the old key. |
| RESEND_API_KEY | Create a new transactional-email key, update the backend, verify a test reset email, and revoke the old key. |
| Android signing | Manage credentials in EAS. Preserve the established signing identity for upgrades. Review the platform's signing-change process if rotation becomes necessary. |

## Common problems

| Symptom | Check |
|---|---|
| Launch stays on wake screen | Confirm the configured API base is reachable from the device and the backend serves `/health`. Check recent deploy logs and use `/health?deep=1` to check MongoDB. |
| Reset email is missing | Check the verified Resend sender, backend variables, delivery logs and resend cooldown. In a local development environment without Resend, find the code in the local terminal. |
| Gemini quota or timeout | Check provider quota and key settings. Try a small question with synthetic data. Review server errors without logging requests or keys. |
| Build fails | Open the EAS phase log. Verify project, profile, environment, Expo Doctor and lockfiles. Avoid including signing or environment credentials in shared logs. |
| Camera or model fails | Check camera permission, usable lighting and framing, a reachable model CDN, and the model Retry screen. Test with the matching APK and backend. |

Each month, check CI and dependency advisories, verify credential access, review basis for backups and perform a restore drill, test auth and a workout on Android, and review provider quotas and policy changes.
