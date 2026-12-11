# Framewise — Photo Composition Coach

Framewise is an Android-first composition companion. Its floating guide layer is designed to sit above your existing camera app; it does not use the camera to take photos.

## Status

Prototype implementation. The composition UI, preference controls, local Expo native-module source, permission/config plugin, launcher artwork, and orientation-based local photo review are present. An Android development build and real-device/OEM test are still required. AI photo analysis is deliberately not enabled: the available model catalog does not expose verified image-input support or pricing, so no photo-upload or AI call is made. GitHub mirroring and release signing remain to be completed.

## Android development build

Install dependencies with `pnpm install`, then use the managed Expo development-build flow for this project. Expo Go cannot load the custom overlay module. On Android, enable “Display over other apps” for Framewise from the in-app explanation. The overlay is tap-through and uses a persistent notification; stop the guide from Framewise. Android version and manufacturer restrictions may limit availability.

## Privacy

Framewise does not request camera access and cannot inspect another app’s live camera preview. The photo-review route uses Android’s system photo picker and keeps the selected image on-device; its current suggestions use image orientation only. It does not upload, remotely store, or run AI analysis on the image.

## License

GNU GPL-3.0-or-later; see `LICENSE`.
