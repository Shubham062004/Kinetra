# Changelog

This project follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [3.0.1] - 2026-12-20

### Security

- Revoke existing sessions after a password change or reset.
- Remove unused Android permissions and disable app backup and cleartext Android connections.
- Restrict pose WebView navigation and validate app-bound messages.
- Apply compatible dependency security updates.

### Fixed

- Remove locally stored coach messages and pending workouts after account deletion.
- Restore Expo Android template extraction and PNG asset loading during release builds.

## [3.0.0] - 2026-12-20

### Added

- Camera setup, rep counting and form feedback for nine exercises.
- Workout history, activity charts, streaks and offline session recovery.
- Gemini coach, validated meal plans and saved diet preferences.
- Light, Dark and System themes, Scan K artwork and a cold-start screen.
- Automated API integration, mobile and CI checks.

### Changed

- Kinetra branding and app package identity `com.shubh.kinetra`.
- Feature-based mobile source layout and versioned release configuration.
- Authenticated API responses, account-scoped data and indexed history pagination.

### Removed

- Obsolete branding assets, mock plans, legacy pose detectors and template screens.
