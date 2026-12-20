# Build guide traceability

Numbering follows the attached guide. The guide is a source of acceptance criteria. The user request controls the work. Pass means the cited behavior was inspected or tested locally. A phone row requires device or provider verification.

| Guide item | Requirement | Evidence | Status |
|---|---|---|---|
| 1.1 | Brand names and Settings version | mobile/app.json and SettingsScreen; tracked-tree search | Pass |
| 1.2 | App IDs, build code and package versions | Expo config and signed APK manifest; patch version supersedes 3.0.0 | Pass |
| 1.3 | Lowercase mobile and backend paths | Repository tree and clean checkout | Pass |
| 1.4 | Generated native folders ignored | mobile/.gitignore and tracked-file inventory | Pass |
| 1.5 | Supplied logo files and native asset wiring | APK has Scan K assets; original design folder and exact prescribed SVG/splash filenames differ | Fail |
| 1.6 | Shared KinetraLogo mark and wordmark | WakeScreen and entry screens; SVG path and Inter/Barlow fonts | Pass |
| 1.7 | API URL from environment | shared/config/env.ts and EAS preview configuration | Pass |
| 1.8 | Move original pre-3.0 audit into archive | Original audit source absent from current repository | Fail |
| 1.done | Start Expo Go and merge rename branch | Rename fulfilled across later commits; v3/1-rename tip remains unmerged | Fail |
| 2.1 | Startup environment validation and examples | backend/src/config/env.ts and example env files | Pass |
| 2.2 | No shared cache for private responses | app.ts Cache-Control; two-account diet integration test | Pass |
| 2.3 | General, auth and AI rate limits | rateLimiters.ts; wrong-code and local integration coverage | Pass |
| 2.4 | CORS, methods, Helmet, JSON limit and safe keys | app.ts and sanitize.ts; disallowed-origin test | Pass |
| 2.5 | Zod and standard response envelopes | API integration invalid-query matrix and respond.ts | Pass |
| 2.6 | Hashed six-digit OTP, expiry, limit, resend and successful consumption | otpService.ts, integration tests and OtpInput | Pass |
| 2.7 | Password rule, bcrypt and HS256 seven-day JWT | Shared password rule and auth service; session-version metadata added for password-change revocation | Pass |
| 2.8 | Brevo HTTPS with timeout and development fallback | Mocked Brevo integration; live delivery remains owner verification | Pass |
| 2.9 | Delete account cascade and change password | API integration tests and user service | Pass |
| 2.10 | Single JWT signing module | backend/src/utils/jwt.ts | Pass |
| 2.11 | API env and optional ID configuration | shared/config/env.ts and mobile/.env.example | Pass |
| 2.12 | Lazy native Google sign-in and backend audience validation | useGoogleSignIn and auth service; valid real Google account flow needs configuration | you test on your phone |
| 2.13 | SecureStore token with web-only browser fallback | storage.ts and storage.web.ts; mobile auth tests | Pass |
| 2.14 | Single private 401 logout and redirect | Mobile retry and 401 tests | Pass |
| 3.1 | Shared catalog, workout IDs and migration | config/exercises.json and migrate-workouts.ts | Pass |
| 3.2 | Protected paginated workout history | API cursor tests including foreign and missing cursor | Pass |
| 3.3 | Seconds stored and first-session stats correct | Session tests and formatting tests | Pass |
| 3.4 | Timezone streak and actual form averages | Midnight/offset and history aggregation tests | Pass |
| 3.5 | Shared Home and Progress values and week | Activity API, Home and Progress source | Pass |
| 3.6 | MET and workout duration with weight fallback | Shared calorie estimator | Pass |
| 3.7 | Profile, goals, preferences, initials and appearance | Profile screen, User model and local appearance state | Pass |
| 3.8 | Diet shape and preference persistence | Diet generation and isolation integration tests | Pass |
| 3.9 | Shared contracts and invalid-response guard | shared/api/contracts.ts and api.ts | Pass |
| 3.10 | Shallow and deep health and indexes | Express health route, schema indexes and local query review | Pass |
| 3.11 | Server wake, retry and status | Mobile 401/retry tests and wake implementation | Pass |
| 3.12 | Password settings and email read-only | SettingsScreen, EditProfileScreen and protected route | Pass |
| 3.done | Workout appears on Home, Progress and History | Verify a physical workout with the final APK | you test on your phone |
| 4.1 | Nine exercise logic and scoring table | ML.md and workout state-machine tests | Pass |
| 4.2 | Deadlift and Lunges connected | rules.ts and catalog regression cases | Pass |
| 4.3 | Real form scores and frequent fault cues | Engine tests for good/bad form and fault ranking | Pass |
| 4.4 | Zero score, hip guard, squat cue and confidence fixes | Workout regression tests | Pass |
| 4.5 | Smoothed, severity-colored skeleton | SkeletonOverlay; confirm against a camera feed | you test on your phone |
| 4.6 | Phone setup with SVG and side/front instructions | WorkoutScreen and device route | you test on your phone |
| 4.7 | Pinned model/runtime, timeout, Retry, permission screen and CDN decision | PoseDetectionView and WorkoutScreen; test slow initial load and denied permission | you test on your phone |
| 4.8 | Keep awake, pause in background, haptics and person cue | LiveWorkout and useTracking; native behavior | you test on your phone |
| 4.9 | Resize, adaptive inference and measured speed if available | capture.ts and useTracking; physical FPS unmeasured | you test on your phone |
| 4.10 | Durable offline save and retry | Queue tests plus restart QA | Pass |
| 4.11 | Summary with observed stats and top faults | WorkoutSummaryScreen and engine stats tests | Pass |
| 4.12 | Angle and all nine exercise state-machine tests | Jest workout tests | Pass |
| 5.1 | Pinned Gemini model, deadline, retry and friendly errors | Provider unit tests and local quota/timeout integration | Pass |
| 5.2 | Profile/context, 10 messages, limits and refusal instructions | Gemini service and unit cases; provider behavior is partly probabilistic | Pass |
| 5.3 | Structured reply schema, ready IDs and fallback | AI unit tests and CoachCards | Pass |
| 5.4 | Server nutrition targets, validated meals, persisted plan and cooldown | Meal service unit tests and generated diet integration | Pass |
| 5.5 | Coach keyboard, indicator, chips, history and Retry | CoachScreen; native keyboard layout pending | you test on your phone |
| 5.6 | Actionable workout cards and nutrition cards | CoachCards; open Setup on phone | you test on your phone |
| 5.7 | Diet meals, preferences, error and cooldown UI | DietScreen and backend integration | you test on your phone |
| 5.8 | Advice disclaimer | CoachCards and DietScreen | Pass |
| 5.done | Live coach and diet experience | Owner key and real providers required; local tests mock them | you test on your phone |
| 6.1 | Shared design tokens, Tailwind and font loading | tokens.ts, tailwind.config.js and root layout | Pass |
| 6.2 | Light/Dark/System persistence and camera exception | Theme resolver and contrast tests; native bars included in phone QA | you test on your phone |
| 6.3 | Shared UI kit and touch targets | DataScreen.tsx and native accessibility checklist | you test on your phone |
| 6.4 | Restyled list of app screens and no duplicate Settings heading | Route source and phone QA screen list | you test on your phone |
| 6.5 | Home greeting, totals, quick start, chart and Nutrition | HomeScreen and shared activity service | Pass |
| 6.6 | Five tabs and access to Profile and History | TabLayout and Home/Progress links | Pass |
| 6.7 | Camera HUD, concise cue and Pause/Reset/Finish | LiveWorkout; exercise interaction on Android | you test on your phone |
| 6.8 | Skeletons and useful empty states | Shared UI and screens | Pass |
| 6.9 | Scan K launch motion and rotating copy | WakeScreen; verify reduced motion | you test on your phone |
| 6.10 | Timed warm-up carousel, tips and auto transition | WakeScreen and RootLayout; simulate local cold start | you test on your phone |
| 6.11 | 90-second error, Retry and login wait | API wake code and shared wake screen | Pass |
| 6.12 | Compact AI loading screen | LiveWorkout model-loading view | Pass |
| 6.13 | Local exercise graphics under size limit or category icons | ExercisePicker category icons | Pass |
| 7a.1 | Remove obsolete files and screenshots | Deletion commits and tracked-file inventory | Pass |
| 7a.2 | Read historic EAS failures and identify root cause | Old runs named failing phases; detailed logs expired | Fail |
| 7a.3 | One-off scripts, unused dependencies and logging | Source cleanup, backend logger and production Babel setting | Pass |
| 7a.4 | Feature source layout and thin routes | mobile/src tree and Expo Router paths | Pass |
| 7a.5 | Backend layer separation | backend/src tree and app/controller/service structure | Pass |
| 7a.6 | ESLint, Prettier, EditorConfig and strict checks | Both package configs and CI | Pass |
| 7a.7 | Compression, lean, pagination and indexed aggregates | Database/API tests and local timings | Pass |
| 7a.8 | Mobile lists, memoization and size comparison | Virtualized History, memoized visuals and Android export check | Pass |
| 7b.1 | Jest, Supertest, isolated MongoDB and mocked providers | Backend integration tests | Pass |
| 7b.2 | Jest Expo for engine/client/store/format/theme | Mobile test suite | Pass |
| 7b.3 | GitHub Actions on push and PR | checks.yml and successful main/tag run | Pass |
| 7b.4 | Manual QA checklist | TESTING.md | Pass |
| 7c.1 | README features, stack, diagram, setup and links | README direct inspection and clean checkout | Pass |
| 7c.2 | Architecture, API, ML, design, security, deployment and PRD guides | Docs exist and internal links checked | Pass |
| 7c.3 | Privacy and terms draft with review note | docs/legal; review by owner pending before store release | Pass |
| 7c.4 | Changelog, contributing, license and templates | Tracked release files | Pass |
| 7d.1 | Release versions, profiles, remote signing and env | EAS config, package versions and APK identity | Pass |
| 7d.2 | Types/lint/tests/Expo Doctor, export and backend build | Quality report | Pass |
| 7d.3 | Authenticated EAS preview build | External build service; no live backend calls | Pass |
| 7d.4 | Main merge, tag and release notes | Git and GitHub release | Pass |
| 7d.5 | Owner install and QA steps | Release checklist and testing guide | Pass |
| 8a.A | Repository, commits, history scan and traceability | Quality report and commit review. Historical phase 1 branch exception above | Fail |
| 8a.B | Coverage targets and dependency checks | Coverage targets passed. Five high and 21 moderate mobile advisory entries remain | Fail |
| 8a.C | Local route validation and lifecycle | API integration suite | Pass |
| 8a.D | Edge cases and phone list | Integration tests, report timings and TESTING.md | Pass |
| 8b.1–9 | Defensive account, input, headers and dependencies checks | Security audit; limits listed per check | Fail |
| 8b.10–16 | AI, device privacy, WebView and bundle checks | Security audit; live provider and native checks remain open | Fail |
| 8c.1–6 | Clean checkout, quality report, checklist and handover | Quality report and linked docs | Pass |
| 8c.7–8 | Patch release APK and verdict | Release checklist and final artifact | Pass |
