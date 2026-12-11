# Framewise — Implementation Plan

## Product scope
Framewise is an Android-first photo-composition companion inspired by the live guidance concept in the linked reel. It will use original name, icon, colors, and interface—not copy Framed branding, artwork, or proprietary screens. The app is not a camera replacement: it must not open its own camera or capture photos. It will provide a floating, touch-through composition-guide layer above the user's chosen stock camera app, and a separate optional after-shot review flow for a photo the user deliberately imports/shares. Because Android apps cannot inspect another camera app's live preview, AI analysis is strictly post-shot and only after explicit consent. Android may require the user to enable the special “display over other apps” permission; device/OEM behavior can vary.

## Required behavior
- Request only the Android draw-over-other-apps special permission needed for the floating guides; do not request camera access for taking photos.
- Let the user start/stop a transparent guide overlay above the stock camera app. The overlay must pass taps through the guide canvas to the camera shutter and controls.
- Offer several selectable framing aids (rule of thirds, center cross, golden-ratio guide, safe-area/aspect frame, and subject-placement target), plus a leveling cue and adjustable guide opacity/scale.
- Provide fast scene presets (portrait, landscape, street, food, and architecture) that select sensible guides without asserting that the app has recognized the live scene.
- Provide a separate photo-review screen that imports a still image from Android's system photo picker. The user confirms before any photo is sent for AI feedback; explain that analysis is a server-side service, and do not save the uploaded image or its review in a remote database.
- Return concise, actionable composition feedback (subject placement, negative space/background, horizon/cropping, one suggested adjustment) and an honest fallback message when analysis fails.
- Offer a privacy/help screen clarifying that Framewise cannot view the live camera preview, cannot take photos, and only analyzes a user-selected image after consent.

## Scope and technical constraints
- Managed Mobile uses the frozen Expo Router / React Native / TypeScript starter. Preserve its app identifiers, schemes, Expo ports, and API/Metro runtime declarations.
- A native Android Expo module/config plugin is required for `SYSTEM_ALERT_WINDOW`, launching the system permission screen, and displaying a WindowManager overlay. Expo Go/Web Preview alone cannot verify this native feature; the app will need a custom Android development build to test the actual overlay.
- The after-shot coach uses the existing server-side LLM helper only after a user action. Keep model credentials server-side; cap accepted image size/type; avoid logging or persisting image bytes; require user authentication to protect the owner's AI allowance. Do not make live paid AI test/benchmark calls without separate cost/call-cap approval.
- The user's GitHub account can receive a separate code mirror if authorized. Mobile native builds require the Manus-managed canonical repository, so GitHub cannot replace that canonical remote.
- Add a GPL-3.0-or-later license and a README explaining the Android permission and post-shot privacy boundary. Keep all server-only credentials out of the Expo bundle.

## Design
Three candidate directions (tail probabilities): “field-optics instrument” with ink-black surfaces and a vivid citron target (0.06); “archival photo notebook” with warm paper and graphite marks (0.04); “night-shoot utility” with deep teal and copper accents (0.03). Chosen: **field-optics instrument**.

- **Design Movement:** Modern field equipment and rangefinder optics, translated into a calm mobile tool rather than a retro camera imitation.
- **Core Principles:** guides are legible over a camera preview; all controls are one-handed; AI feedback is opt-in and specific; no fake live-scene intelligence.
- **Color Philosophy:** near-black graphite surfaces recede while a distinctive acid-citron guide color stays visible over bright and dark scenes; muted warm-white text keeps the review screens comfortable.
- **Layout Paradigm:** full-bleed transparent canvas for overlay mode; compact bottom-sheet controls for presets; separate editorial review sheet for imported photos.
- **Signature Elements:** slim corner brackets framing the image; small numbered subject-placement markers; a citron horizon/level line.
- **Interaction Philosophy:** one tap starts/stops; guide marks ignore touches so the stock camera remains usable; all invasive permission or photo-upload actions are explained at the moment of use.
- **Animation:** short 140–180 ms opacity/scale changes; no looping animation over the viewfinder; animate guide changes once and settle.
- **Typography System:** native system sans for controls and body, with a restrained monospaced face for ratios and guide labels; clear hierarchy from compact section labels to large coaching headline.
- **Brand Essence:** a quiet composition coach for people who already use their phone’s camera; precise, candid, unobtrusive.
- **Brand Voice:** headlines are short and useful; controls describe the action. Examples: “Frame the shot, your way.” / “Pick a photo to get a few concrete framing ideas.”
- **Wordmark & Logo:** original four-corner viewfinder mark with one offset subject dot; no camera lens or borrowed brand marks.
- **Signature Brand Color:** citron `#D8F56A`.

## Project structure
- `app/(tabs)/index.tsx`: overlay setup, guide presets, permission/start/stop flow.
- `app/(tabs)/review.tsx`: system photo picker, per-photo consent, AI feedback and error/retry state.
- `app/(tabs)/settings.tsx`: saved overlay style/opacity/scale and privacy/help.
- `modules/framewise-overlay/`: Android Expo native module and Kotlin WindowManager overlay service.
- `plugins/with-framewise-overlay.js`: config plugin for the native module, overlay permission, and service declaration.
- `server/routers.ts` and a focused server feature module: authenticated, size-limited, no-persistence photo-analysis procedure.
- `components/`: reusable overlay-preference controls and report cards.
- `assets/images/`: original app icon, splash and Android adaptive-icon assets.

## Platform notes
The overlay is not an accessibility service and will not read or inspect other apps. The overlay can draw guides only; Android/OEMs can hide or restrict overlays over some secure surfaces. The user chooses and takes the photo in the official camera app, then shares/imports a saved image into Framewise for optional review.
