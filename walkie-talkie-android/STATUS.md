# BARGUNA VOICE Walkie Talkie — implementation status

## Built in this repository
- Android application shell and channel-selection prototype.
- Firestore security-rule scaffold for pending users, admin approval, and approved channel membership.
- GitHub Actions workflow intended to build a debug APK.

## Not operational yet
- The push-to-talk screen is still a demo; it does not capture or transmit audio.
- Firebase Authentication/Firestore are not connected because this repository has no project-specific `google-services.json`.
- Admin approval requires a trusted Firebase Admin SDK/Cloud Function and a securely configured admin identity.
- Real-time voice requires a signaling/token service and an audio SFU such as LiveKit, plus Android client integration and multi-device testing.

## Required owner-controlled setup
Create/configure the Firebase and audio-service projects, then provide configuration through private GitHub Actions secrets or repository variables. Never publish service-account JSON, private keys, or server tokens in source control. Do not share passwords or secret keys in chat.

A successful CI build alone does not mean the walkie-talkie service is live. The APK must be tested with approved accounts on multiple devices before release.
