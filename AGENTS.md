# Kinetra agent rules

PRODUCT
Kinetra is an AI fitness app: your camera counts reps and checks form. Mobile (Expo, in mobile/), backend (Express + MongoDB, in backend/). Version 3.1.0. Package com.shubh.kinetra.

HOW TO WORK
1. Work autonomously. Run installs, type checks, lint, tests and builds yourself. Ask the owner only when blocked by something only they can give (keys, logins, a test on their phone).
2. The code is the truth. Verify every issue in code before fixing. Never invent features, endpoints or data. No fake or demo data in the app.
3. Rep thresholds of exercises that already count correctly must not change unless a test proves a bug.
4. When a requirement is unclear, pick the safest option, continue, and list the decision in the report.

GIT
- One branch per phase: v3/<number>-<name>, created from main.
- Commit and push after every completed change, however small: each bug fix, rename step, logo update, feature, config change or doc edit is its own commit.
- Commit messages use Conventional Commits: type(scope): what changed, imperative, short body saying why when not obvious. Examples: fix(auth): require JWT_SECRET at startup; chore(brand): replace old icon with the Kinetra icon; feat(settings): add Appearance picker.
- Never mix unrelated changes in one commit. Run the type check (and lint and tests once they exist) before every commit, then push at once.
- Never force push. At the end of a phase: checks pass, merge into main with --no-ff, push main, keep the branch.
- At the end of every task run git status and git log origin/<branch>..HEAD and show that nothing is uncommitted or unpushed.

SECRETS
Never commit .env files, keystores or API keys. Never print env values. If a secret is already committed, tell the owner which one so they can rotate it; ask before rewriting history.

DEPENDENCIES
Add only what is needed. Use npx expo install for Expo packages (SDK 58).

QUALITY
TypeScript, no new any. Every screen and request has loading, empty and error states. Text is short, plain, sentence case.

BRAND AND THEMES
Name Kinetra. Dark theme: background #090B0C, surface #151A17, text #F4F6F0, muted #A7AFA9, Volt #C1FA49 (actions), good #34D399, warning #FFB020, fix #FF5A5F.
Light theme: background #F7F8F4, surface #FFFFFF, raised #ECEFE8, border #DDE2D8, text #101310, muted #5B645D, Volt text #4D7A00, good #0B7A54, warning #8A5A00, fix #C62828.
Settings has Appearance: Light, Dark, System. Volt is a button fill with dark text in both themes.

REPORT AFTER EACH PHASE
(a) What changed, by commit. (b) How to test on an Android phone with Expo Go, step by step. (c) What you could not verify (anything needing real keys or a physical phone). (d) Decisions you made.
