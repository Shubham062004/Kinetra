# 🏋️ AstraFit

### AI-Powered Personal Trainer — Your Camera is Your Coach

[![React Native](https://img.shields.io/badge/React%20Native-0.81-blue?logo=react)](https://reactnative.dev)
[![Expo SDK](https://img.shields.io/badge/Expo-SDK%2054-black?logo=expo)](https://expo.dev)
[![Node.js](https://img.shields.io/badge/Node.js-Express-green?logo=node.js)](https://nodejs.org)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-brightgreen?logo=mongodb)](https://mongodb.com)
[![TensorFlow](https://img.shields.io/badge/TensorFlow.js-MoveNet-orange?logo=tensorflow)](https://www.tensorflow.org/js)
[![License](https://img.shields.io/badge/License-MIT-yellow)](LICENSE)

AstraFit turns your smartphone camera into a real-time personal trainer — detecting full-body pose, validating exercise form, counting reps, and tracking your fitness journey. No wearables. No gym equipment. Just your phone.

</div>

---

## ✨ Features

| Feature | Description |
|---|---|
| 🤖 **AI Pose Detection** | MoveNet Lightning detects 17 body keypoints in real-time via WebGL GPU |
| 🦴 **Live Skeleton Overlay** | Color-coded SVG skeleton drawn directly over the camera feed |
| 📐 **Posture Validation** | Joint angle analysis gives a 0–100 form score per exercise |
| 🔁 **Auto Rep Counting** | Reps counted automatically from posture score transitions |
| 📊 **Per-Joint Metrics** | Real-time breakdown: knee depth, back alignment, elbow stability, etc. |
| 💬 **Live Feedback** | Instant text feedback — "✅ Excellent form!" / "❌ Poor form — reduce weight" |
| 🏃 **5 Exercises Supported** | Squats, Push-ups, Bicep Curls, Deadlift, Lunges |
| 📈 **Progress Dashboard** | Track workouts, streaks, calories, and history |
| 🥗 **Diet Plan** | Personalized nutrition and diet guidance |
| 🤝 **AI Chatbot** | In-app AI fitness assistant |
| 🔐 **Full Auth Flow** | Register, login, OTP verification, forgot/reset password, Google OAuth |

---

## 🏗️ Architecture

```
AstraFit/
├── mobile/               ← React Native / Expo frontend
│   ├── app/                 ← Expo Router screens
│   │   ├── (tabs)/          ← Tab screens (Home, Workouts, Progress, Diet, AI, Profile)
│   │   ├── workout-screen.tsx   ← Live AI workout tracker
│   │   ├── login.tsx / signup.tsx
│   │   ├── onboarding1-3.tsx
│   │   └── ...
│   └── src/
│       ├── ml/
│       │   ├── poseDetector.js      ← TFHub MoveNet model loader
│       │   ├── postureAnalyzer.js   ← Joint angle calculator + posture scorer
│       ├── components/
│       │   ├── PoseDetectionView.jsx ← Hidden WebView: TFjs + MoveNet (WebGL)
│       │   └── SkeletonOverlay.jsx   ← SVG skeleton renderer
│       ├── hooks/
│       │   └── usePoseDetection.js  ← React hook for ML inference loop
│       ├── api/
│       │   └── axiosClient.ts       ← Configured API client
│       ├── store/                   ← Zustand global state
│       └── services/                ← Business logic services
│
└── backend/                 ← Node.js + Express + TypeScript API
    └── src/
        ├── server.ts
        ├── models/          ← Mongoose schemas
        ├── controllers/     ← Route handlers
        ├── services/        ← Business logic
        ├── routes/          ← API route definitions
        ├── middleware/      ← Auth, error handling
        └── utils/           ← JWT, password validation
```

---

## 🤖 AI Pose Detection — How It Works

```
┌─────────────────────────────── workout-screen.tsx ────────────────────────────┐
│                                                                                │
│  ┌──────────────────────────────────────────┐                                 │
│  │        CameraView (expo-camera)           │  ← Live camera, full screen    │
│  │        facing="front", animateShutter=off │                                │
│  └──────────────────────────────────────────┘                                 │
│  ┌──────────────────────────────────────────┐                                 │
│  │        SkeletonOverlay (SVG)             │  ← Bones + joints overlay       │
│  │   Green = good form  Orange/Red = fix    │                                 │
│  └──────────────────────────────────────────┘                                 │
│  ┌──────────────────────────────────────────┐                                 │
│  │   PoseDetectionView (1×1 hidden WebView) │  ← ML engine (WebGL GPU)       │
│  │   TFjs from CDN → MoveNet Lightning      │                                 │
│  │   Receives base64 frames every 500ms     │                                 │
│  │   Returns: 17 normalised keypoints       │                                 │
│  └──────────────────────────────────────────┘                                 │
│                                                                                │
│  Flow:  CameraView → takePictureAsync (base64, no flash, no sound)            │
│         → injectJavaScript → WebView MoveNet inference                        │
│         → postMessage → keypoints → postureAnalyzer → score + metrics         │
│         → SkeletonOverlay redraws → UI updates                                │
└────────────────────────────────────────────────────────────────────────────────┘
```

**Why WebView for ML?**
Running TFjs inside a WebView (browser JS context) gives us:
- ✅ WebGL GPU acceleration (no native TFjs bridge needed)
- ✅ Works in Expo Go — no dev build required
- ✅ Zero Metro bundling conflicts (CDN loads happen at runtime)
- ✅ True 30fps video inference vs periodic snapshot limitations

**MoveNet Output:** `[1, 1, 17, 3]` tensor → `[y_norm, x_norm, confidence]` per joint

---

## 🛠️ Tech Stack

### Frontend
| Library | Version | Purpose |
|---|---|---|
| React Native | 0.81.5 | Core framework |
| Expo SDK | ~54.0.33 | Build & native APIs |
| Expo Router | ~6.0.23 | File-based navigation |
| expo-camera | ^55.0.14 | Live camera feed |
| react-native-webview | latest | Hidden ML execution context |
| react-native-svg | ^15.15.3 | Skeleton overlay rendering |
| TensorFlow.js | 4.22.0 | Pose inference (CDN, WebGL) |
| MoveNet Lightning | via CDN | 17-keypoint body detection |
| React Query | ^5.90.21 | Server state management |
| Zustand | ^5.0.11 | Client state management |
| expo-linear-gradient | ^55.0.8 | UI gradients |
| React Native Reanimated | ~4.1.1 | Animations |

### Backend
| Library | Version | Purpose |
|---|---|---|
| Node.js + Express | latest | REST API server |
| TypeScript | ~5.9.2 | Type safety |
| MongoDB + Mongoose | latest | Database |
| bcryptjs | latest | Password hashing |
| jsonwebtoken | latest | JWT auth |
| nodemon + ts-node | latest | Development server |
| google-auth-library | latest | Google OAuth |
| dotenv | latest | Environment config |

---

## 🚀 Getting Started

### Prerequisites
- Node.js ≥ 18
- MongoDB (local or Atlas URI)
- Expo Go app on your phone (iOS or Android)

### 1. Clone the repository
```bash
git clone https://github.com/Shubham062004/AstraFit.git
cd AstraFit
```

### 2. Backend setup
```bash
cd backend
npm install

# Create environment file
cp .env.example .env
# Edit .env — set MONGODB_URI and JWT_SECRET

npm run dev
# Server runs on http://localhost:5000
```

### 3. Frontend setup
```bash
cd mobile
cp .env.example .env.local
# Set EXPO_PUBLIC_API_URL to the backend base URL including /api
npm install --legacy-peer-deps
npx expo start -c
```

Scan the QR code with **Expo Go** on your phone.

---

## ⚙️ Environment Variables

### Backend — `backend/.env`
```env
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/astra-fit
JWT_SECRET=<random secret of at least 32 characters>

# Optional — Google OAuth
GOOGLE_CLIENT_IDS=<comma-separated OAuth audiences>

# Required in production for password resets
BREVO_API_KEY=
MAIL_FROM_EMAIL=
MAIL_FROM_NAME=Kinetra
```

---

## 🌐 API Reference

Base URL: `http://localhost:5000/api`

### Auth
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/auth/register` | Register new user |
| `POST` | `/auth/login` | Login with email + password |
| `POST` | `/auth/google` | Google OAuth login |
| `POST` | `/auth/forgot-password` | Send OTP to email |
| `POST` | `/auth/verify-otp` | Verify OTP code |
| `POST` | `/auth/reset-password` | Reset password with OTP |
| `POST` | `/auth/change-password` | Change password with current password |
| `GET` | `/auth/me` | Get current user (auth required) |

### Workouts
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/workouts` | Read the exercise catalog |
| `POST` | `/workouts/session` | Save completed workout session |
| `GET` | `/workouts/history` | Page through saved sessions using `limit` and `cursor` |
| `GET` | `/workouts/activity` | Read totals, streak and the last seven days. Pass `offset` in minutes east of UTC |

### User & Progress
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/user/profile` | Get profile and preferences |
| `PUT` | `/user/profile` | Update profile and goals |
| `PATCH` | `/user/settings` | Update the notifications preference |
| `GET` | `/diet` | Read the latest plan and saved preferences |
| `PUT` | `/diet/preferences` | Save diet type, allergies, fasting, equation sex and activity level |
| `POST` | `/diet/generate` | Generate and save meals. Returns the same plan, preferences and cooldown as GET |
| `POST` | `/ai/chat` | Send a message (up to 1,000 characters) and up to ten prior turns |

### Gemini setup and owner checks

Set `GEMINI_API_KEY` in the backend environment and restart the server. Leave it unset to test the `AI_NOT_CONFIGURED` message on both generation endpoints. The optional `GEMINI_MODEL` defaults to [gemini-3.6-flash](https://aistudio.google.com/docs/models/gemini-3.6-flash). Check [pricing](https://aistudio.google.com/docs/pricing#gemini-3.6-flash) and [Google's data terms](https://aistudio.google.com/docs/terms#unpaid-services) before deployment. Use synthetic test accounts for free-tier trials. Use an appropriate paid service for personal data.

The coach sends the current question, up to ten earlier messages, fitness measurements, dietary preferences and recent activity. Names, emails and authentication tokens are excluded from the profile context. The backend sets `store: false` for Gemini interactions. The last 50 messages are saved per account on the device. Each model attempt times out after 20 seconds, with one retry for transient failures or invalid output.

Daily targets use the adult Mifflin-St Jeor equation with weight in kilograms, height in centimetres and age in years. The user selects an equation and activity setting. Activity factors are 1.2, 1.375, 1.55 and 1.725. The app adjusts the estimate by -300 kcal for loss, +250 kcal for gain or zero otherwise, with a 1,200 kcal floor. Target energy is split between protein (25%), fat (30%) and carbohydrates (the remainder). Generated meal totals and macros must match within 5%. Always review ingredients for allergies. Saved supplements are displayed separately. The model is only asked for meals.

1. Run `npm test` in both `backend/` and `mobile/`. The automated tests require no Gemini key.
2. Run `npm run dev` in `backend/`. Point `EXPO_PUBLIC_API_URL` at the reachable server with the `/api` suffix and run `npx expo start --go -c` in `mobile/`.
3. Open Coach in Expo Go. Check keyboard visibility and Retry without a key. With a configured key, request a push workout, then tap Start Workout to open Setup.
4. Try an unrelated question and a request for an extreme diet. Check the refusal, then reopen Coach and check history.
5. Complete an adult test profile, save diet preferences, and generate meals. Reopen Diet to verify that the plan and one-hour countdown persist.

The API returns `{ success: true, data }` on success and `{ success: false, error: { code, message } }` on failure. Deploy the updated mobile app alongside the API contract change. Build the backend from the full repository checkout so it can read the mobile exercise catalog.

---

## 📱 App Screens

```
Onboarding (1→2→3)
       ↓
  Login / Signup
    ↓         ↓
Forgot     Google
Password    OAuth
       ↓
    Home (Dashboard)
    ├── Workouts Tab
    │    └── Workout Screen ← AI Pose Detection Live
    ├── Progress Tab
    ├── Diet Plan Tab
    ├── AI Chatbot Tab
    └── Profile Tab
         └── Settings / Edit Profile
```

---

## 📁 Key Source Files

| File | Role |
|---|---|
| `mobile/app/workout-screen.tsx` | Core workout AI screen |
| `mobile/src/components/PoseDetectionView.jsx` | WebView ML engine |
| `mobile/src/components/SkeletonOverlay.jsx` | SVG skeleton renderer |
| `mobile/src/ml/postureAnalyzer.js` | Joint angle + posture scoring |
| `mobile/src/ml/poseDetector.js` | MoveNet model loader |
| `backend/src/controllers/authController.ts` | Auth logic |
| `backend/src/models/User.ts` | User mongoose schema |
| `backend/src/server.ts` | Express app entry point |

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch: `git checkout -b feat/your-feature`
3. Commit changes: `git commit -m 'feat: add your feature'`
4. Push to branch: `git push origin feat/your-feature`
5. Open a Pull Request

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<div align="center">

Built with ❤️ by [Shubham](https://github.com/Shubham062004)

⭐ Star this repo if you found it useful!

</div>       ↓
Forgot     Google
Password    OAuth
       ↓
   Home (Dashboard)
   ├── Workouts Tab
   │    └── Workout Screen ← AI Pose Detection Live
   ├── Progress Tab
   ├── Diet Plan Tab
   ├── AI Chatbot Tab
   └── Profile Tab
        └── Settings / Edit Profile
```

---

## 📁 Key Source Files

| File | Role |
|---|---|
| `mobile/app/workout-screen.tsx` | Core workout AI screen |
| `mobile/src/components/PoseDetectionView.jsx` | WebView ML engine |
| `mobile/src/components/SkeletonOverlay.jsx` | SVG skeleton renderer |
| `mobile/src/ml/postureAnalyzer.js` | Joint angle + posture scoring |
| `mobile/src/ml/poseDetector.js` | MoveNet model loader |
| `backend/src/controllers/authController.ts` | Auth logic |
| `backend/src/models/User.ts` | User mongoose schema |
| `backend/src/server.ts` | Express app entry point |

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch: `git checkout -b feat/your-feature`
3. Commit changes: `git commit -m 'feat: add your feature'`
4. Push to branch: `git push origin feat/your-feature`
5. Open a Pull Request

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<div align="center">

Built with ❤️ by [Shubham](https://github.com/Shubham062004)

⭐ Star this repo if you found it useful!

</div>

### Migrating existing workouts

Run `npm run migrate:workouts` from `backend` for a dry run. Review the counts and take a database backup. Run `npm run migrate:workouts -- --apply` once with the old API stopped, then deploy the new API. The script can be rerun after an interruption.

Historical camera durations already used seconds. The migration keeps those values and rebuilds user totals from sessions. It keeps an unidentified session with a missing catalog ID, excludes ambiguous legacy perfect scores from the average, and reports malformed records for review. Legacy calorie estimates use the saved weight, or 70 kg when absent. The old mock meal plan is excluded from diet reads.

`GET /health` returns status and uptime. Add `?deep=1` to check MongoDB as well.
