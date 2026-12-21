# Phone QA

Use a disposable test account on a matching backend (`https://kinetra-backend.onrender.com`). Install the signed preview APK from [GitHub Releases v3.1.0](https://github.com/Shubham062004/Kinetra/releases/tag/v3.1.0), or use `npx expo start --go -c` in `mobile` for the local backend. Verify the signed APK against an authorized, matching HTTPS test deployment. Save the device, Android version, build and results for each check. Use test profiles when testing the coach with a free Gemini key.

- [ ] Verify the app reports version 3.1.0 and opens the Android camera permission prompt without requesting microphone or legacy storage access.
- [ ] Register, reject duplicate email, sign out, sign in, reject a wrong password, and reopen with a saved session.
- [ ] Request password reset, enter a valid six-digit code, set a new password, and sign in. Separately check expiry, five wrong attempts, and resend cooldown.
- [ ] Test granted and denied camera access. For each exercise below, use the setup instructions and perform five controlled reps with clear start and finish positions. Repeat with short range and confirm the cue or count changes where expected.
- [ ] During a workout, test Pause, Resume, Reset, background pause, and Finish. Check reps, duration, form, history, and weekly activity.
- [ ] Go offline after model load, finish a workout, restore connectivity, and reopen the app. Check the saved workout syncs once.
- [ ] Use a local test server that delays the first health response. Check the warm-up carousel, automatic transition and Retry on failure. Keep the connection slow enough to observe loading without changing production config.
- [ ] Ask the coach for a workout, tap Start Workout, test Retry and reopen chat to check history. Ask an off-topic question and make an unsafe request. In an environment without a key, check the friendly AI error.
- [ ] Set profile measurements and diet preferences. Generate meals, confirm saved preferences and the cooldown, then compare with a second account.
- [ ] In Settings, test the notifications preference and change password. Verify Light, Dark and System on every screen, including signed-out screens, camera overlays and summary. In System, change the phone theme without relaunching.
- [ ] Delete the disposable account. Verify the app signs out and protected reads no longer work for that account.

| Exercise | Checked |
|---|---|
| Pushups | ☐ |
| Back Squats | ☐ |
| Bicep Curls | ☐ |
| Shoulder Press | ☐ |
| Bent Over Row | ☐ |
| Lateral Raise | ☐ |
| Band Squat | ☐ |
| Deadlift | ☐ |
| Lunges | ☐ |

## Device edge cases

| Setup | Expected result |
|---|---|
| Small screen around 360 × 640, tablet, and 200% font size | Main actions and labels remain readable and reachable |
| TalkBack and Reduce motion | Controls announce their purpose, and the wake screen respects reduced motion |
| Slow network and airplane mode | Wake and model Retry are reachable. A queued workout syncs once when connectivity returns |
| Permission revoked in Android settings during a workout, then reopen | App handles denial and links back to settings |
| Device rotation, low light, two people, or partial body | Layout and controls remain usable. Lost or unreliable pose frames do not add reps |
| Camera network inspection on an authorized test device | The device may fetch model assets. Workout writes contain computed results and no frames |
| A second signed-in device, then reset the password | The old session signs out on its next protected request |
| Delete an account after generating chats and queuing a workout | The initiating device signs out and removes that account’s indexed chats and queue |

[Deployment](DEPLOYMENT.md) · [ML rules](ML.md) · [Quality report](QUALITY_REPORT.md)
