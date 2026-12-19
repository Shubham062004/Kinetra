# Design system

The [tokens](../mobile/src/shared/theme/tokens.ts) provide foreground, background, surface, border and status colors, spacing steps from 4 to 32, radii of 12, 18 and 28, and type scales. Inter Regular, SemiBold and Bold provide body and control text. Barlow Condensed ExtraBold Italic provides display type.

Volt `#C1FA49` uses ink `#090B0C` on primary actions in both themes. Light-theme accent text uses `#4D7A00`. Camera overlays retain the dark camera palette. The theme provider uses Light, Dark or the current system appearance and persists the user's choice.

Use [shared UI](../mobile/src/shared/ui/DataScreen.tsx) for controls, cards, stats, progress rings, avatars and loading, empty and error states. [WakeScreen](../mobile/src/shared/ui/WakeScreen.tsx) provides the Scan K and reduced-motion behavior. Theme tests verify the main text and surface pairings.
