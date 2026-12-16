# AstraFit welcome and sign-in

The public entry route introduces camera-based posture tracking. **Get Started** opens the existing login flow. Returning users can also use **Log in** in the header. The authenticated workout and account screens retain their existing design.

[Desktop welcome](desktop.png) · [Mobile welcome](phone.png) · [Tablet welcome](tablet.png) · [Mobile login](login.png)

## Five findings from the original interface

| Priority | Finding | Effect on the user |
| --- | --- | --- |
| 1 | The welcome photo kept a 4 by 5 ratio at nearly the full window width inside a fixed-height layout. | At 1440 × 900 the headline and explanation disappeared, leaving users to decide whether to continue without knowing what the app does. |
| 2 | Login stacked a large logo, a banner and the form above the alternative actions. | At 390 × 844, Google sign-in and account creation required scrolling. New users could miss their next step. |
| 3 | Login placeholders had 3.65:1 contrast and field borders had 1.19:1 against the field surface. | It was difficult to find inputs and read their hints, especially in bright light. |
| 4 | Errors depended on native alerts and controls had little keyboard or pending feedback. | Web users could miss a failed attempt, lose their place or try another submission while waiting. |
| 5 | The welcome screen had an empty header, remote artwork and an unexplained percentage. | With images unavailable, the main visual went blank. The screen gave users little context for the sample result or the brand. |

## Design system

| Element | Specification |
| --- | --- |
| Surfaces | Canvas `#090B0C`, field and card surface `#171A1C`, hover `#24282A`, form border `#697174` |
| Text | Headings `#F7F8F8`, supporting text `#BDC2C5`, hints `#A5ACB0`, errors `#FF9C99` |
| Action | Lime `#C1FA49`, hover `#D4FF7A`, pressed `#A3DE32`, ink `#090B0C` |
| Type | Barlow Condensed ExtraBold Italic for display type, Inter Regular and Bold for everything else. The welcome headline scales from about 31 to 120, login title 48 or 60, body 16 or 19, form labels and errors 14, preview annotations 10–18. |
| Spacing | A 4-unit base with 4, 8, 12, 16, 20, 24, 28, 32, 36 and 56 for gaps and padding. Outer margins are 16 or 24 on phones, 6.5% on wide screens. Content stops growing at 1280. |
| Buttons | Primary 56 high, secondary 52, smaller targets at least 44. Primary and secondary corners have a 12-unit radius. A white focus ring, distinct hover and pressed colors, disabled styling, spinner and inline errors cover interaction states. |
| Cards | Tracking preview with 20 or 32 corners, high-contrast dark overlays and lime joint markers. The phone login view uses a compact horizontal card with 16-unit corners. |
| Inputs | Persistent labels, minimum height 52, radius 12, 16-unit entry text, lime focus border and error text below each field. Submission locks editing until the request settles. |

The main action has a 16:1 contrast ratio. Supporting text on the canvas measures 10.98:1, hints on fields 7.60:1 and field borders against their surface 3.51:1. These checks cover specific color pairs. Full WCAG conformance also depends on assistive technology, interaction and platform testing.

## Implementation

- [Welcome](../../app/onboarding1.tsx) and [login](../../app/login.tsx) use the [shared controls and layout](../../components/entry/) and [theme](../../constants/entryTheme.ts).
- The preview retains the original 92% example. The SVG and photo scale together. The screen does not activate the camera. The progress animation respects reduced motion.
- The existing AstraFit logo is reused. The fonts and their SIL Open Font Licenses are in [assets/fonts](../../assets/fonts/).
- The built-in image generator created [the lunge photograph](../../assets/images/lunge.jpg). The app bundles a JPEG version of the original square image.

<details>
<summary>Final image prompt</summary>

Create a square photorealistic sports campaign photograph for a premium AI fitness app. An athletic adult woman with tan skin and dark hair tied in a high messy ponytail, focused expression, wearing a plain black athletic sports top, high waisted graphite leggings, white training shoes. She is performing a deep forward lunge, seen in exact side profile facing LEFT, front knee bent at 90 degrees, back knee hovering over floor, back foot on toes, hands clasped in front of her chest, elbows bent. Her posture is tall, straight back. Complete full-body shot from head to toe, head near top center, feet near bottom, entire body filling the square. Strong, beautiful athletic silhouette. Dramatic directional light from upper left catching her face, arm and the lines of her leg muscles, slight sweat, sharp pale cool rim light along ponytail, shoulder and back. Rich warm natural skin, desaturated deep black shadows. Dim industrial training studio with textured charcoal concrete wall, black rubber floor, very subtle atmospheric haze and broad diagonal shafts of cool white daylight from upper left through tall out-of-frame windows, background falling off to near black, high contrast, sophisticated minimalist editorial art direction. Shot on a pro sports camera, fine photographic detail, lifelike anatomy. Just the photograph. No text, no lines or diagrams, no overlays, no logos, no watermarks, no other people, no equipment.

</details>
