# HTTP API

The API returns `{ success: true, data }` or `{ success: false, error: { code, message } }`. Protected routes require `Authorization: Bearer <token>` and an existing account. Tokens expire after seven days and are invalidated by a password change or reset. The primary mobile base URL ends in `/api/`. All paths below are absolute.

Common errors include 400 `INVALID_REQUEST` for validation failure, 401 `UNAUTHORIZED` for missing or rejected authentication, 403 `FORBIDDEN` for a blocked origin, 429 `RATE_LIMITED` for request limits, and 500 `SERVER_ERROR`. JSON bodies are limited to 100 kB. Unmatched routes return 404 `NOT_FOUND`. Additional endpoint errors are listed below.

| Method and path | Auth | Request | Success data | Additional errors |
|---|---|---|---|---|
| GET `/` | No | None | `{status:"ok"}` | — |
| GET `/health` | No | Optional `deep=1` | `{status:"ok",uptime}` in seconds | 503 `DATABASE_UNAVAILABLE` |
| POST `/api/auth/register` | No | `name,email,password`, optional `age,height,weight,goal` | 201 `{user,token}` | 400 duplicate account or password rule |
| POST `/api/auth/login` | No | `email,password` | `{user,token}` | 401 invalid credentials |
| POST `/api/auth/forgot-password` | No | `email` | Generic `{message}` | — |
| POST `/api/auth/verify-otp` | No | `email,otp`, six digits as a string | `{message}` | 400 invalid or expired code |
| POST `/api/auth/reset-password` | No | `email,otp,newPassword` | `{message}` | 400 invalid or expired code or invalid password |
| POST `/api/auth/google` | No | `idToken` | `{user,token}` | 401 invalid token, 503 `UNAVAILABLE` |
| GET `/api/auth/me` | Yes | None | User | 404 `NOT_FOUND` |
| POST `/api/auth/change-password` | Yes | `currentPassword,newPassword` | `{message}` | 403 incorrect password, 409 `CONFLICT` |
| GET `/api/user/profile` | Yes | None | User | 404 `USER_MISSING` |
| PUT `/api/user/profile` | Yes | At least one of `name,age,height,weight,primaryGoal,weeklyCommitment` | User | 404 `USER_MISSING` |
| PATCH `/api/user/settings` | Yes | `notifications` boolean | `{notifications}` | 404 `USER_MISSING` |
| GET `/api/user/stats` | Yes | None | Workout totals | — |
| DELETE `/api/user` | Yes | None | `null` | — |
| GET `/api/workouts` | Yes | Optional `search,offset,limit` with default limit 50 and max 100 | Exercise catalog array | — |
| POST `/api/workouts/session` | Yes | `exerciseId,requestId,totalReps,durationSeconds,formScore`, optional UTC `completedAt`. Request ID is UUID. | 201 Workout entry | 400 `EXERCISE_UNAVAILABLE` |
| GET `/api/workouts/history` | Yes | Optional `limit` from 1 to 100 and ObjectId `cursor` | `{items:WorkoutEntry[],nextCursor}` | — |
| GET `/api/workouts/activity` | Yes | Optional `offset` minutes east of UTC | Activity summary | — |
| GET `/api/dashboard/summary` | Yes | Same as activity | Activity summary | — |
| GET `/api/progress/weekly` | Yes | Same as activity | Activity summary | — |
| GET `/api/diet` | Yes | None | Diet snapshot | — |
| PUT `/api/diet/preferences` | Yes | `allergies,intermittentFasting`, optional `dietType,equationSex,activity` | Diet preferences | 404 `USER_MISSING` |
| POST `/api/diet/generate` | Yes | Empty | 201 Diet snapshot | 400 profile or preference checks, 409 `DIET_BUSY` or `DIET_CHANGED`, 429 `DIET_COOLDOWN` with Retry-After, AI errors below |
| POST `/api/ai/diet/generate` | Yes | Empty | Same as diet generation | Same as diet generation |
| POST `/api/ai/chat` | Yes | `message` up to 1000 characters, optional `history` up to 10 user or assistant turns, optional UTC `offset` | Coach reply | 404 `USER_MISSING`, AI errors below |

AI errors include 429 `AI_QUOTA`, 503 `AI_NOT_CONFIGURED`, `AI_KEY_INVALID` or `AI_MODEL`, 502 `AI_UNAVAILABLE` or `AI_INVALID_PLAN`, and 504 `AI_TIMEOUT`.

**User** includes ID, email, name, notification preferences and optional age in years, height in cm, weight in kg, primary goal and weekly commitment. **Workout entry** includes ID, exercise ID, reps, duration in seconds, calories, form score and completion time. **Totals** includes workouts, reps, duration in seconds and calories. **Activity summary** includes today, totals, seven dated totals, nullable average score and streak. **Diet snapshot** includes nullable plan, preferences and nullable next generation time. The plan contains targets, meals, supplements and generation time.

See the [shared types](../backend/src/shared/data.ts), [request validators](../backend/src/validators/index.ts), and [exercise catalog](../mobile/src/features/workout/config/exercises.json) for field shapes. Coach replies are `text`, `workout_plan` or `diet_summary`.
