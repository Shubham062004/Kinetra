# Release checklist

## Verified locally

- [x] Preserve the original `v3.0.0` tag.
- [x] Test protected endpoints, app retry behavior, and local workout accounting.
- [x] Scan Git history with redaction and inspect the application bundle.
- [x] Document API, setup and known security limitations.

## Production gates

- [ ] Resolve remaining Expo-related dependency advisories and review the camera WebView supply chain.
- [ ] Set backend secrets and public EAS variables for the production deployment. Verify database indexes, backup and restore, a healthy deployment, and any approved keep-alive job.
- [ ] Verify real password-reset delivery and Gemini responses using an appropriate plan and test account.
- [ ] Have the policy drafts and store disclosures reviewed.
- [ ] Install the signed APK and verify Kinetra identity, icon, splash and all acceptance checks on Android.
- [ ] Run the accessibility, camera and offline scenarios in [TESTING.md](TESTING.md).

**Verdict: No-go for production.** The signed preview is for QA. Remaining advisory review, native camera and device checks, and deployment verification are required for production.
