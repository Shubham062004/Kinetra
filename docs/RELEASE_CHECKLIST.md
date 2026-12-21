# Release checklist

## Verified locally

- [x] Preserve the original `v3.0.0` tag.
- [x] Test protected endpoints, app retry behavior, and local workout accounting.
- [x] Scan Git history with redaction and inspect the application bundle.
- [x] Document API, setup and known security limitations.
- [x] Walk through the README in a fresh clone with local MongoDB and Metro.

## Android preview

- [x] Verify the 3.1.0 package versions and run the backend and mobile gates (0 production dependency vulnerabilities in both packages).
- [x] Verify Render backend health (`https://kinetra-backend.onrender.com/health` and `/health?deep=1` return HTTP 200) and Resend mail integration tests.
- [x] Verify native template generation, Expo Doctor (20/20), and local Android Hermes export on Expo SDK 58.
- [ ] Confirm a device upgrade from 3.0.1, launcher icon, splash, permission prompts and launch.

Download `Kinetra-3.1.0.apk` from the Assets section of [GitHub Releases v3.1.0](https://github.com/Shubham062004/Kinetra/releases/tag/v3.1.0) (or [all releases](https://github.com/Shubham062004/Kinetra/releases)). The preview APK (`3.1.0`, `versionCode 5`, Expo SDK 58) was built on EAS at [build 01d43f63](https://expo.dev/accounts/shubhamkumar.py/projects/kinetra/builds/01d43f63-036c-4227-bd17-3294b654bf00) ([APK download](https://expo.dev/artifacts/eas/Hj4pFVke9HoKvKCOshEyFEBAjT-GyxokepC1K6iydDI.apk), expires 2027-01-04). Open the downloaded file on Android. If asked, allow installation from that browser, install the app, then follow [Phone QA](TESTING.md).

## Production gates

- [x] Clear Expo-related production dependency advisories (Expo SDK 58 upgrade).
- [ ] Review the camera WebView CDN supply chain.
- [ ] Set production EAS variables (currently configured for `preview` only). Verify database indexes, backup and restore, and any approved keep-alive job.
- [ ] Verify real password-reset delivery and Gemini responses using an appropriate plan and test account.
- [ ] Have the policy drafts and store disclosures reviewed.
- [ ] Install the signed APK and verify Kinetra identity, icon, splash and all acceptance checks on Android.
- [ ] Run the accessibility, camera and offline scenarios in [TESTING.md](TESTING.md).

**Verdict: No-go for production.** The Android preview is for QA. Remaining advisory review, native camera and device checks, and deployment verification are required for production.
