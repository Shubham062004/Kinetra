# Commit review

Reviewed commits reachable from release branches and tags. GitHub-generated merge subjects are flagged separately from authored subjects. Historical branding in subjects is abbreviated. The review flags format and obvious multi-area changes. Commit history is preserved.

| Commit | Subject | Review |
|---|---|---|
| 252e800 | fix(mobile): restore Metro file-based asset loading | Pass |
| 6b71f46 | test(api): cover account settings and provider journeys | Pass |
| 75169b8 | fix(android): restore Expo template extraction during prebuild | Pass |
| a1489ca | Merge pull request #14 from Shubham062004/v3/8-verification | GitHub merge subject |
| 8d2e7cb | chore(test): declare the integration test environment | Pass |
| 9c921bf | docs(release): reflect the current product version | Pass |
| ea04019 | fix(deps): constrain Expo tools to patched dependencies | Pass |
| 3b09c28 | fix(mobile): use the named Axios client factory | Pass |
| 049b38e | fix(test): load the MongoDB driver outside the Jest sandbox | Pass |
| 02b57fd | docs(release): record verification and handover | Pass |
| a0b02b3 | fix(release): use a valid preview version increment | Pass |
| 7de5581 | chore(release): prepare version 3.0.1 | Pass |
| a9c46b4 | chore(deps): apply compatible security updates | Pass |
| 0394ce5 | fix(profile): clear local data after account deletion | Pass |
| 27be084 | fix(workout): constrain the pose WebView bridge | Pass |
| 1d2a6a8 | fix(android): restrict permissions and cleartext traffic | Pass |
| b928336 | fix(auth): revoke sessions after password changes | Pass |
| f41cccd | chore(release): merge Kinetra 3.0.0 | Pass |
| 19304d7 | ci: run lint typecheck and tests for backend and mobile | Pass |
| 7fe8dd7 | docs(release): document Kinetra 3.0.0 and phone acceptance tests | Pass |
| b1351e3 | test(mobile): run motion and app regressions with jest-expo | Multiple change areas or broad scope |
| 29f6812 | test(api): cover authentication, workout data and diet isolation | Multiple change areas or broad scope |
| dfe0bc1 | chore(expo): link Kinetra 3.0.0 and configure managed release profiles | Pass |
| e315f27 | docs(release): describe feature layout and quality checks | Multiple change areas or broad scope |
| 26c9fa6 | perf(mobile): trim dependencies and virtualize workout history | Pass |
| 6cad021 | refactor(api): move business logic into services and optimize reads | Pass |
| 23fb743 | refactor(mobile): organize features and leave Expo routes as screen entry points | Pass |
| 4252190 | chore(assets): replace legacy icons and remove unused images and screenshots | Pass |
| 6169632 | chore(release): remove unused migration and template scripts | Pass |
| 55c2af9 | chore(release): remove archived build records and scratch output | Pass |
| d973b95 | chore(design): merge Kinetra themes and screen redesign | Pass |
| 4bde05d | fix(design): refine home layout and restore navigation after settings reload | Pass |
| c34354c | feat(design): theme coaching and camera screens and verify contrast | Multiple change areas or broad scope |
| d486525 | feat(design): introduce responsive Kinetra themes, launch flow and navigation | Pass |
| c2ed303 | chore(ai): merge Gemini coach and diet planning phase | Pass |
| 56cdea6 | docs(ai): document Gemini setup and mobile verification | Pass |
| d158de9 | fix(ai): enforce reply safeguards and supported Gemini schema bounds | Pass |
| 557f7a0 | feat(diet): show saved meals and preferences with a regeneration countdown | Pass |
| ef5e989 | feat(coach): keep recent conversations and open workouts from validated cards | Pass |
| f4520a3 | feat(ai): validate Gemini coaching and generate meals against server targets | Pass |
| e2df255 | chore(workouts): merge workout tracking and recovery phase | Pass |
| f803297 | fix(workouts): preserve zero squat signals and verify five-rep sequences | Pass |
| a4ca53a | fix(workouts): include live camera controls in generated styles | Multiple change areas or broad scope |
| 17ff3b6 | feat(workouts): show measured session totals and top fault tips | Pass |
| bf47269 | feat(workouts): guide setup and adapt live MoveNet tracking to device speed | Pass |
| 95b4c3f | feat(workouts): queue completed sessions per account and sync on launch | Pass |
| 57d6747 | Merge pull request #12 from Shubham062004/v3/4-workouts | GitHub merge subject |
| b566155 | feat(workouts): count and score nine exercises with tested movement rules | Pass |
| 1aa995f | chore(data): merge persisted data phase | Pass |
| c6aba35 | feat(data): connect Kinetra screens to persisted data | Pass |
| ea53d59 | chore(security): merge authentication and API safeguards | Pass |
| 7f701e7 | fix(auth): preserve access to legacy mixed-case emails | Pass |
| f2e1f3a | fix(auth): clear expired sessions and redirect once on 401 | Pass |
| dcbbf23 | fix(storage): isolate localStorage in the web implementation | Pass |
| b56f213 | fix(auth): use optional native Google sign-in and verify token audiences | Pass |
| 16613d7 | fix(mobile): load API configuration from the Expo environment | Pass |
| 6049352 | refactor(auth): remove duplicate JWT signing module | Pass |
| 15f77b3 | fix(auth): delete account data and require current password for changes | Pass |
| 55d6528 | feat(mail): deliver password reset codes through Brevo HTTPS | Pass |
| 22dc46a | fix(auth): share password policy and enforce HS256 tokens | Pass |
| 1011b3d | fix(auth): protect six-digit password resets and hide credentials | Pass |
| 847c441 | fix(api): validate route inputs and standardize error responses | Pass |
| 312813d | fix(api): restrict CORS and reject unsafe MongoDB keys | Pass |
| 848a2b1 | fix(api): limit auth attempts by IP and email and AI calls by user | Pass |
| 0a258ff | fix(cache): prevent reuse of personalized API responses | Pass |
| e7961ce | fix(config): validate backend environment before startup | Pass |
| ac40780 | fix(ui): escape the dashboard heading apostrophe | Pass |
| 0e01893 | chore(brand): replace legacy names with Kinetra | Pass |
| df33b44 | docs: add agent rules | Pass |
| d8ce225 | update UI and UX | Nonconforming format or initial capitalization |
| f196cd4 | fix: convert mislabeled jpeg assets to true png format | Pass |
| 2a9f0c9 | feat: Final rebranding to [old brand] and build config fixes | Nonconforming format or initial capitalization, Multiple change areas or broad scope |
| 75828f5 | feat: Final rebranding to [old brand] and build config fixes | Nonconforming format or initial capitalization, Multiple change areas or broad scope |
| 4cf8a53 | chore: Rename app folder to [old brand] and fix build config | Nonconforming format or initial capitalization |
| 0578bc2 | feat: Rebrand to [old brand] and update logo branding | Nonconforming format or initial capitalization |
| 88e19df | fix: refine CORS, Helmet and rate limit for cross-origin web support | Pass |
| 483b373 | fix: update CORS configuration to allow frontend origin | Pass |
| e392d3d | chore: fix lint errors and optimize workout tracking | Pass |
| 390a3e1 | Switch AI model to gemini-2.5-pro | Nonconforming format or initial capitalization |
| 1305adc | Update AI logging | Nonconforming format or initial capitalization |
| 7d0d121 | fix: remove extra closing paren in PoseDetectionView causing Metro syntax error | Pass |
| 3896a1f | fix: restore TypeScript types in PoseDetectionView (forwardRef generics + prop interface) | Pass |
| 893be59 | fix: commit updated package-lock.json and add .npmrc legacy-peer-deps for EAS build | Pass |
| 90dcdd1 | fix: remove conflicting packages for EAS build (vision-camera, worklets, tfjs-native, react 19) | Pass |
| 94eda69 | build: EAS config - APK profile, remove vision-camera plugin, fix app.json | Nonconforming format or initial capitalization |
| 010673b | feat: update production API URL to deployed Render backend | Pass |
| 3e244e0 | fix: move @types/* and typescript to dependencies for Render build | Pass |
| f702a93 | deploy | Nonconforming format or initial capitalization |
| 0f6e66a | fix: full TypeScript typing across ML components | Pass |
| 1a019d0 | feat: production deploy prep | Pass |
| e67055f | chore: add dist/ to backend .gitignore | Pass |
| e1adad5 | chore: add build script and update start to use compiled dist | Pass |
| cdf431b | fix: remove double auth redirect causing render conflict in index.tsx | Pass |
| ab7b660 | feat: simplify onboarding and auth routing | Pass |
| 20fed8f | docs: rewrite README with full project documentation | Pass |
| 7ebf9a0 | feat: integrate ML pose detection with real-time joint tracking | Pass |
| 63d7890 | backend ready for deployment | Nonconforming format or initial capitalization |
| 74ee93f | Merge pull request #9 from Shubham062004/workout-screen | GitHub merge subject |
| 48f5d68 | feat: complete workout camera screen with backend API, animated drag-to-hide dashboard, and permissions | Multiple change areas or broad scope |
| 38b3b36 | Merge pull request #8 from Shubham062004/backend-update | GitHub merge subject |
| c7f2df2 | implement backend in all pages | Nonconforming format or initial capitalization |
| 4d4bde3 | Merge pull request #7 from Shubham062004/feature/ai-ml-integration | GitHub merge subject |
| 3cea3d2 | fix backend | Nonconforming format or initial capitalization |
| ccb3602 | Merge pull request #6 from Shubham062004/feature/workout-camera-ml | GitHub merge subject |
| 91f52b6 | feat: complete AI fitness platform integration, backend APIs, and frontend connection | Multiple change areas or broad scope |
| 9147e5d | feat: implement workout camera screen and backend integration for live tracking | Pass |
| 5b1b29d | Merge pull request #5 from Shubham062004/feature/dashboard-workout-backend | GitHub merge subject |
| ab37e22 | feat: backend for dashboard and workouts using mongodb | Pass |
| f67dade | fix: resolve Google Auth invalid_request and Signup NaN crashes | Pass |
| 10012fb | fix: update mongoose pre-save hook and API port | Pass |
| 2164130 | Merge pull request #4 from Shubham062004/feature/ui-interactions | GitHub merge subject |
| eacfb5e | fix: implement cross-platform storage and fix expo-secure-store version | Pass |
| 67b8c8e | implement authentication | Nonconforming format or initial capitalization |
| b33a780 | fix: remove non-existent font reference to fix metro build error | Pass |
| 1441be0 | feat: implement comprehensive frontend interaction layer with api services, zustand, and react-query | Pass |
| 22b4b36 | Convert Node.js backend to TypeScript | Nonconforming format or initial capitalization |
| 78f9d74 | Add new screens and navigation updates | Nonconforming format or initial capitalization |
| 4f41b4c | Implement frontend interaction layer | Nonconforming format or initial capitalization |
| 3f8a911 | chore: add react-query, zustand, axios, react-hook-form, zod dependencies | Pass |
| 278222d | css | Nonconforming format or initial capitalization |
| 85b3a48 | Merge pull request #3 from Shubham062004/create-UI-screens | GitHub merge subject |
| 7c828d2 | fix(deps): update tailwindcss to ^3.4.1 to prevent Metro premature close error | Pass |
| 5096d6c | fix(layout): remove explore button correctly and hide history tab | Pass |
| af128b0 | fix(tailwind): add custom colors and fix styling rendering cache | Pass |
| c3840f7 | feat: setup NativeWind CSS configuration and Add Progress Screen mapped from HTML | Pass |
| b660da6 | feat: Add UI screens for Home, Workouts, History, Profile and Settings | Nonconforming format or initial capitalization |
| 16a902e | fix login and signup | Nonconforming format or initial capitalization |
| 6c50265 | fix login and signup | Nonconforming format or initial capitalization |
| b4cbf8d | Merge pull request #2 from Shubham062004/feature/auth-backend-setup | GitHub merge subject |
| 884d823 | feat: add backend authentication system for [old brand] | Pass |
| f0878f4 | Merge pull request #1 from Shubham062004/login-signup-screens | GitHub merge subject |
| 4f31dc7 | feat: login and signup screens with onboarding refactoring | Pass |
| f9bead8 | setup frontend | Nonconforming format or initial capitalization |
| fb8a4c6 | Add README.md | Nonconforming format or initial capitalization |
