# Architecture

Expo Router entries compose screens from `mobile/src/features`. Shared configuration, API contracts, themes and UI live under `mobile/src/shared`. TanStack Query handles remote reads. Zustand tracks authentication and server status. Native SecureStore holds the session and coach history. AsyncStorage holds appearance and pending workout saves.

The API validates input with Zod, authenticates protected routes and calls services through thin controllers. Mongoose connects to MongoDB. Workout sessions are the source for cursor-paginated history and activity aggregation. A per-account request ID deduplicates offline retries. Password changes and resets increment the account session version, so earlier sessions are rejected on their next protected request. Profile, workout statistics, workouts and diet are scoped to the authenticated user.

The MoveNet WebView loads model files over HTTPS and performs inference on the phone. The API receives workout summaries. Gemini receives selected coach context or nutrition targets and preferences. Resend sends password-reset email.

[API](API.md) · [ML](ML.md) · [Security](SECURITY.md)
