# Kinetra

Kinetra uses your phone camera to count workout reps and give form cues in real time. It keeps workout history, progress, a fitness coach, and meal plans in one app.

- Nine camera-tracked exercises with setup guides, rep counts, form feedback and summaries
- History, weekly activity, streaks and estimated calories
- Account-scoped offline workout saving with automatic retry
- Gemini coach and meal plans with a one-hour regeneration cooldown
- Light, Dark and System appearance settings

## Stack and architecture

Expo SDK 58, React Native, TypeScript, NativeWind, TanStack Query and Zustand power the mobile app. Express, Zod and Mongoose power the API. MoveNet and TensorFlow.js run inside an on-device WebView. Gemini and Resend are accessed from the API.

```mermaid
flowchart LR
  Camera --> Device[Mobile app and on-device MoveNet]
  Device -->|HTTPS and JSON| API[Express API]
  API --> MongoDB[(MongoDB)]
  API --> Gemini[Gemini]
  API --> Resend[Resend]
```

## Quick start

Use Node.js 22 and a running MongoDB instance. For local QA, use a disposable local database and point the app only to that API. Keep the repository layout intact because both packages use the exercise catalog and shared contracts.

1. In `backend`, run `npm ci` and copy `.env.example` to `.env`. Configure MongoDB and a locally generated JWT secret, then run `npm run dev`.
2. In `mobile`, run `npm ci` and copy `.env.example` to `.env.local`. Set the API URL to a host reachable by your phone, including `/api/`.
3. Run `npx expo start --go -c` and scan the QR code in Expo Go. Confirm the backend responds to `GET /health`. For Android on the same Wi-Fi, use the computer’s LAN IP in `EXPO_PUBLIC_API_URL`, for example `http://192.168.1.20:5000/api/`. A signed APK requires HTTPS.

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | Required MongoDB connection string |
| `JWT_SECRET` | Required server-only signing secret of at least 32 characters |
| `NODE_ENV`, `PORT` | Backend environment and port, default development and 5000 |
| `CORS_ORIGINS`, `TRUST_PROXY_HOPS` | Comma-separated browser origins and trusted proxy count |
| `GOOGLE_CLIENT_IDS`, `GOOGLE_CLIENT_ID` | Accepted Google OAuth audiences, with a single-ID fallback |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | Server-only AI key and model, default `gemini-3.6-flash` |
| `RESEND_API_KEY`, `MAIL_FROM_EMAIL`, `MAIL_FROM_NAME` | Email credentials and sender, required in production |
| `EXPO_PUBLIC_API_URL` | Public API base URL |
| `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`, `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` | Optional public Google OAuth client IDs |

Set public build values through EAS environments and backend secrets on the server. When running development without Resend, read the reset code in the backend terminal. Gemini calls require a key. Google sign-in requires a compatible native build.

## Scripts and source layout

Both packages support `npm run lint`, `npm run typecheck`, `npm test` and `npm run format`. Use `npm run build` then `npm start` in the backend for a compiled server. `npm run migrate:workouts` previews migration of legacy workout data. See the deployment guide before applying it.

- `mobile/app` contains Expo Router entries.
- `mobile/src/features` contains auth, workout, coach, diet, progress and profile.
- `mobile/src/shared` contains UI, theme, configuration, API and utilities.
- `backend/src` contains config, middleware, validators, routes, controllers, services, models, utilities and tests.

## Android preview

Get the signed APK (`3.1.0`) from the Assets section of the [Kinetra v3.1.0 release](https://github.com/Shubham062004/Kinetra/releases/tag/v3.1.0) (or [all releases](https://github.com/Shubham062004/Kinetra/releases)). Preview builds connect to the hosted backend at https://kinetra-backend.onrender.com. See the [release checklist](docs/RELEASE_CHECKLIST.md) for device checks and the production verdict.

## Screenshots

Screenshots for Home, Camera, Progress and Settings are pending a phone capture.

## Documentation

[Architecture](docs/ARCHITECTURE.md) · [API](docs/API.md) · [ML](docs/ML.md) · [Design](docs/DESIGN.md) · [Security](docs/SECURITY.md) · [Deployment](docs/DEPLOYMENT.md) · [PRD](docs/PRD.md) · [Testing](docs/TESTING.md)

[Privacy draft](docs/legal/privacy-policy.md) · [Terms draft](docs/legal/terms-of-service.md) · [Contributing](CONTRIBUTING.md) · [Changelog](CHANGELOG.md) · [MIT License](LICENSE)
