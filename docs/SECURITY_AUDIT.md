# Security verification

Application tests ran against local Express and isolated MongoDB fixtures. Brevo and Gemini were mocked. The audit uses defensive assertions and configuration inspection. It does not attempt cryptanalysis, build exploits, or probe the hosted API.

| Check | Method and result | Finding |
|---|---|---|
| Session expiry, unauthenticated routes and deleted users | All protected route and account deletion integration tests reject the session | Pass |
| Password change and reset revocation | Regression first reproduced an accepted old session. Current tests reject old sessions and accept a new login | SEC-01, High, fixed |
| Reset validation, expiry, five attempts and replay | In-memory MongoDB and mock email. Reset consumes a valid OTP and returns a generic response for an unknown email | Pass |
| Account isolation | Two authenticated fixtures, independent diet snapshots and foreign history cursor; deletion removes server records | Pass |
| Input and responses | Every route rejects unexpected fields. Selected wrong types, invalid range and a disallowed CORS origin are covered. Unsafe key filtering and body limit were inspected | Pass for covered cases |
| Provider bounds and scope | Simulated timeout, quota, invalid schema and rule-override input. Real provider behavior still needs owner testing | Partial |
| APK permissions, backup, release signing | 3.0.0 APK requested audio and legacy storage and enabled backup. Android config now disables backup and removes unnecessary permissions | SEC-02, Medium, fixed in config |
| Camera WebView | Validate bridge messages and bound dimensions, landmarks and message size. Deny nonlocal top-level navigation, file access, mixed content and extra windows | SEC-03, Medium, fixed in code |
| Account deletion on device | Cleans indexed chat chunks and pending-workout keys belonging to the deleted account. Ordinary sign-out preserves unsynced workouts for that account | SEC-04, Medium, fixed for deletion |
| Camera traffic | Source review found camera stills processed in the local WebView. The mobile API receives workout summaries. Expo writes a small JPEG to cache and deletes it after encoding. Native network observation remains outstanding | Partial |
| Git history and APK patterns | Gitleaks redacted history scan and static patterns for known key types in the Android bundle. See quality report for scope and counts | Pass within scanner scope |
| Dependency advisories | Compatible updates applied. Remaining Expo dependency advisories require resolution before a production Go decision | SEC-05, open |
| Persistence and logs | Native token uses SecureStore. Web uses browser storage. Production Babel removes mobile console logging. Provider and backup retention remain deployment-specific | Partial |

Camera model and scripts load from versioned CDN URLs. Version pinning alone leaves a supply-chain dependency. The WebView processes resized camera images, so native testing and review of that data boundary are required before a store release. The production APK must be checked for its actual permission list and backup settings.

[Quality report](QUALITY_REPORT.md) · [Release checklist](RELEASE_CHECKLIST.md) · [Security architecture](SECURITY.md)
