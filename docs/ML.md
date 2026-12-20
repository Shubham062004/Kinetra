# Motion tracking

The camera takes frames, resizes them to a maximum side of 192 pixels, and sends JPEGs to the local inference WebView. TensorFlow.js 4.22.0 and MoveNet SinglePose Lightning v4 run in that WebView. A frame is eligible when the required landmarks on the active side are visible at confidence 0.3 or higher. Exposure, distance, camera angle, occlusion and device speed affect accuracy.

| Exercise ID | Rep states, in degrees | Form checks |
|---|---|---|
| `pushup` | Elbow <90, then >160 | Body line at least 160 and forearm tilt at most 30 |
| `squats` | Knee <99, then ≥144 | Torso tilt at most 45 and side difference at most 15 |
| `bandsquat` | Knee <90, then >160 | Torso tilt at most 35 and side difference at most 15 |
| `bicepcurl` | Elbow >150, then <60 | Upper-arm tilt at most 15 |
| `shoulderpress` | Elbow <90, then >150 with wrist above shoulder | Forearm tilt at most 20 and side difference at most 15 |
| `bentoverrow` | Elbow >150, then <90 | Torso lean at least 35 and forearm tilt at most 40 |
| `lateralraise` | Lift <30, then >80 | Elbow at least 145, lift at most 100, side difference at most 15 |
| `deadlift` | Hip ≤100, then ≥160 with knee ≥150 | Shin tilt at most 22 and hip angle at least 45 |
| `lunges` | Knee ≤100, then ≥160 | Torso tilt at most 20 and knee angle at least 65 |

The engine detects shallow reversals, scores form separately from counting, and aggregates fault episodes. The UI smooths tracked segments and displays confidence and severity. The session summary averages scored frames and shows the two most frequent fault cues. The native app validates frame messages before consuming landmarks. Camera input stays in the local WebView. See the security audit for the CDN verification and physical-device gates.

Add a stable ID in the [exercise catalog](../mobile/src/features/workout/config/exercises.json), then add its state transitions, landmarks, penalties and setup guidance using the [rules](../mobile/src/features/workout/ml/rules.ts) and [workout screen](../mobile/src/features/workout/components/WorkoutScreen.tsx). Add complete, shallow, poor-form and low-confidence cases to the [tests](../mobile/tests/workouts.test.cjs). Enable `ready` and `aiTracked` after verification. Both flags are currently false for Crunches and Planks.
