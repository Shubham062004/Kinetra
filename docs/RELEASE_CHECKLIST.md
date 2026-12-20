# Release checklist

## Verified locally

- [x] Preserve the original `v3.0.0` tag.
- [x] Test protected endpoints, app retry behavior, and local workout accounting.
- [x] Scan Git history with redaction and inspect the application bundle.
- [x] Document API, setup and known security limitations.
- [x] Walk through the README in a fresh clone with local MongoDB and Metro.

## Android preview

- [x] Verify the 3.0.1 package versions and run the backend and mobile gates.
- [x] Verify native template generation, Expo Doctor, local export and the idle database benchmark.
- [ ] Confirm a device upgrade from 3.0.0, launcher icon, splash, permission prompts and launch.

Download `Kinetra-3.0.1.apk` from the Assets section of [GitHub Releases](https://github.com/Shubham062004/Kinetra/releases). Open the downloaded file on Android. If asked, allow installation from that browser, install the app, then follow [Phone QA](TESTING.md).

## Production gates

- [ ] Resolve remaining Expo-related dependency advisories and review the camera WebView supply chain.
- [ ] Set backend secrets and public EAS variables for the production deployment. Verify database indexes, backup and restore, a healthy deployment, and any approved keep-alive job.
- [ ] Verify real password-reset delivery and Gemini responses using an appropriate plan and test account.
- [ ] Have the policy drafts and store disclosures reviewed.
- [ ] Install the signed APK and verify Kinetra identity, icon, splash and all acceptance checks on Android.
- [ ] Run the accessibility, camera and offline scenarios in [TESTING.md](TESTING.md).

**Verdict: No-go for production.** The Android preview is for QA. Remaining advisory review, native camera and device checks, and deployment verification are required for production.
