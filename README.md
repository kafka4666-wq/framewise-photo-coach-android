# Framewise — Photo Composition Coach

Framewise is an Android-first composition companion. Its floating guide layer is designed to sit above your existing camera app; it does not use the camera to take photos.

**Public source:** [github.com/kafka4666-wq/framewise-photo-coach-android](https://github.com/kafka4666-wq/framewise-photo-coach-android) (GPL-3.0-or-later). Manus remains the canonical mobile project; GitHub is a public code mirror.

## Current status

The composition UI, local Expo native-module source, Android permission/config plugin, launcher artwork, and orientation-based local photo review are present. An Android development build and real-device/OEM test are still required. AI photo analysis is deliberately disabled because the available model catalog does not expose verified image-input support or pricing, so no photo-upload or AI call is made.

## Build and use on Android

Create an **Android APK (Personal Use)** from the Manus Dashboard’s Android build flow; that native build action must be started by the project owner in the Dashboard. Expo Go cannot load Framewise’s custom overlay module. Install the APK, open Framewise, allow **Display over other apps**, return to the app, choose a guide/preset and opacity/size, enable the guide, then open your stock camera. The transparent overlay is tap-through. Stop it from Framewise.

After taking a photo in your camera app, open **Review → Import a Photo**. The current prompts use image orientation only and remain on-device; they do not upload, persist, or run AI analysis on the photo.

## GitHub Actions and configuration

The public repository does not yet contain a GitHub Actions APK-build workflow. A GitHub-hosted Android build needs an Expo/EAS project linked to this app, an `EXPO_TOKEN` repository secret, and correct build-time public variables for the app’s API and OAuth endpoints/ID. Add secrets in GitHub **Settings → Secrets and variables → Actions**; do not commit secret values. Do not place server-only credentials such as `MANUS_API_KEY`, `MANUS_JWT_SECRET`, or the built-in LLM key in the public repository or Android bundle. The Manus Dashboard build is the ready path until EAS is linked.

## Privacy and permissions

Framewise does not request camera or microphone access and cannot inspect another app’s live camera preview. Android may restrict overlays over secure screens or on some manufacturer builds. The system photo picker grants the review screen access to the selected image only.
