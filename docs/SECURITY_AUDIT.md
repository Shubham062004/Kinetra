# Security verification

Application tests ran against local Express and isolated MongoDB fixtures. Brevo and Gemini were mocked. The audit uses defensive assertions and configuration inspection. It does not attempt cryptanalysis, build exploits, or probe the hosted API.

| Check | Method and result | Finding |
|---|---|---|
| Session expiry, unauthenticated routes and deleted users | All protected route and account deletion integration tests reject the session | Pass |
| Password change and reset revocation | Regression first reproduced an accepted old session. Current tests reject old sessions and accept a new login | SEC-01, High, fixed in `b928336` |
| Reset validation, expiry, five attempts and replay | In-memory MongoDB and mock email. Reset consumes a valid OTP and returns a generic response for an unknown email | Pass |
| Account isolation | Two authenticated fixtures, independent diet snapshots and foreign history cursor; deletion removes server records | Pass |
| Input and responses | Every route rejects unexpected fields. Selected wrong types, invalid range and a disallowed CORS origin are covered. Unsafe key filtering and body limit were inspected | Pass for covered cases |
| Provider bounds and scope | Simulated timeout, quota, invalid schema and rule-override input. Real provider behavior still needs owner testing | Partial |
| APK permissions, backup, release signing | 3.0.0 APK requested audio and legacy storage and enabled backup. Android config now disables backup and removes unnecessary permissions | SEC-02, Medium, fixed in `1d2a6a8` |
| Camera WebView | Validate bridge messages and bound dimensions, landmarks and message size. Deny nonlocal top-level navigation, file access, mixed content and extra windows | SEC-03, Medium, fixed in `27be084` |
| Account deletion on device | Cleans indexed chat chunks and pending-workout keys belonging to the deleted account. Ordinary sign-out preserves unsynced workouts for that account | SEC-04, Medium, fixed in `0394ce5` |
| Camera traffic | Source review found camera stills processed in the local WebView. The mobile API receives workout summaries. Expo writes a small JPEG to cache and deletes it after encoding. Native network observation remains outstanding | Partial |
| Git history and APK patterns | Gitleaks redacted history scan and static patterns for known key types in the Android bundle. See quality report for scope and counts | Pass within scanner scope |
| Dependency advisories | Backend production has zero findings. Mobile production has five high and 21 moderate findings, with zero critical. Three high findings share the Expo Router query-string decoder chain. The remaining two concern Expo CLI archive extraction and Metro image inspection | SEC-05, open |
| Persistence and logs | Native token uses SecureStore. Web uses browser storage. Production Babel removes mobile console logging. Provider and backup retention remain deployment-specific | Partial |

Three high dependency reports name Expo Router, query-string and decode-uri-component. npm recommends an Expo Router major upgrade. The 3.0.1 patch keeps Expo SDK 54. Details are in [GHSA-vcc3-ghjq-m6fr](https://github.com/advisories/GHSA-vcc3-ghjq-m6fr) and [GHSA-qr28-fpjm-wq7f](https://github.com/advisories/GHSA-qr28-fpjm-wq7f).

A build-time high finding concerns the build tool `tar` 7.5.24. Expo SDK 54 uses its streaming extraction interface. Forcing 8.1.10 caused the EAS Android prebuild to fail during template extraction. Regression coverage in `mobile/tests/android-privacy.test.cjs` now exercises the bundled SDK template. Commit `75169b8` restores the compatible extractor. Metro also depends on the file-path API of `image-size` 1.2.1. Overriding it with 2.4.0 failed on Expo Router PNG files. A regression now reads the Kinetra icon through Metro. Review both build-time advisories at the next SDK update.

Camera model and scripts load from versioned CDN URLs. Version pinning alone leaves a supply-chain dependency. The WebView processes resized camera images, so native testing and review of that data boundary are required before a store release. The production APK must be checked for its actual permission list and backup settings.

[Quality report](QUALITY_REPORT.md) · [Release checklist](RELEASE_CHECKLIST.md) · [Security architecture](SECURITY.md)
