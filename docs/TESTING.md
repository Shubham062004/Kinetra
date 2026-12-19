# Phone QA

Use a disposable test account on a matching backend. Install the preview APK from its EAS build page or use `npx expo start --go -c` in `mobile`. Save the device, Android version, build and results for each check. Use test profiles when testing the coach with a free Gemini key.

- [ ] Register, reject duplicate email, sign out, sign in, reject a wrong password, and reopen with a saved session.
- [ ] Request password reset, enter a valid six-digit code, set a new password, and sign in. Separately check expiry, five wrong attempts, and resend cooldown.
- [ ] Test granted and denied camera access. For each exercise below, use the setup instructions and perform five controlled reps with clear start and finish positions. Repeat with short range and confirm the cue or count changes where expected.
- [ ] During a workout, test Pause, Resume, Reset, background pause, and Finish. Check reps, duration, form, history, and weekly activity.
- [ ] Go offline after model load, finish a workout, restore connectivity, and reopen the app. Check the saved workout syncs once.
- [ ] Open against a sleeping server. Check the warm-up carousel, automatic transition and Retry on failure. Keep the connection slow enough to observe loading without changing production config.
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

[Deployment](DEPLOYMENT.md) · [ML rules](ML.md)
