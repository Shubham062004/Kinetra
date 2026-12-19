# Kinetra 3.0.0 product requirements

Kinetra helps people use a phone camera to count reps, see form cues and track workout consistency. The primary flow is account setup, exercise selection, camera setup, workout, summary and review in Progress or History.

| Area | Acceptance |
|---|---|
| Workouts | Offer nine ready exercises with setup, rep counts, form cues, pause, reset and finish |
| History and progress | Show saved workout totals, week and streak. An offline save syncs to its owner once |
| Coach | Support fitness, nutrition and recovery questions with optional structured workout and diet replies |
| Diet | Calculate targets, respect stored preferences, save validated meal plans and show a regeneration cooldown |
| Account | Support email, optional native Google login, reset and deletion |
| Design | Support Light, Dark and System with accessible principal color pairings and launch feedback |

Camera accuracy depends on lighting, framing and device speed. The first model load needs network access. AI coaching and diet generation need a configured Gemini key. Push delivery is outside the current scope, though the notification preference can be saved.

[Manual acceptance tests](TESTING.md) · [ML rules](ML.md)
