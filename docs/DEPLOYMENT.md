# Deployment

## Backend on Render

Use the full repo checkout so the compiled API can read the shared exercise catalog. The hosted backend runs at https://kinetra-backend.onrender.com. Set the build command to `npm ci --prefix backend && npm run build --prefix backend` and start command to `npm start --prefix backend`. Configure `/health` as the health check. Set `NODE_ENV=production` and the backend variables listed in the [README](../README.md) through Render's dashboard. Use `/health?deep=1` for a separate database reachability check.

In MongoDB Atlas, create a database user scoped to the application and allow the Render service's outgoing addresses according to your deployment. Set the Atlas connection string in `MONGODB_URI`. For legacy workouts, run `npm run migrate:workouts` in the backend to inspect the dry run. Back up before using `npm run migrate:workouts -- --apply`.

Verify the sender domain in Resend and configure the email key, sender address and sender name on Render. Trigger a reset for a test account and verify delivery. Configure Gemini separately. Use synthetic data on the free tier and review provider data terms before sending user information.

If using cron-job.org, schedule an HTTPS GET to `/health` at the interval permitted by your hosting plan. Confirm from the service logs that requests arrive. Provider policies and plan limits govern uptime and idle behavior. Turn the job off when testing a cold start.

## Android builds through EAS

The build profiles use EAS-managed signing and Node.js 22. From `mobile`, run the following commands.

```sh
npx eas-cli whoami
npx eas-cli project:info
npx eas-cli env:create --environment preview --name EXPO_PUBLIC_API_URL --visibility plaintext
npx eas-cli build --platform android --profile preview
```

Set the API value to the public HTTPS Render URL with the `/api/` suffix (`https://kinetra-backend.onrender.com/api/`). Create that variable only if missing. Configure the same variable in the production environment before building an AAB. The preview profile produces an internal APK and production produces an app bundle. Use EAS-managed credentials and accept the new Android keystore prompt on a new project. Native Google login requires matching OAuth client IDs and the signing fingerprint.

Open the signed Android preview (`3.1.0`) in [GitHub Releases v3.1.0](https://github.com/Shubham062004/Kinetra/releases/tag/v3.1.0) or on its EAS build page and install the APK, or run `adb install -r path/to/kinetra.apk` with a USB-connected device. Follow the [phone QA checklist](TESTING.md).
