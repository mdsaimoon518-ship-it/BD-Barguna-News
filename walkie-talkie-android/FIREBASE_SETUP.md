# BARGUNA VOICE Walkie Talkie — Firebase setup

The Android starter is in this folder. This repository branch is not yet a working live-audio service.

## Required setup
1. Create a Firebase project in the Firebase console.
2. Add an Android app with package name `bd.bargunavoice.walkietalkie`.
3. Download `google-services.json` and place it in `app/google-services.json`. Never commit private service-account keys.
4. Enable Firebase Authentication (Email/Password) and Cloud Firestore.
5. Create Firestore using the rules in `firestore.rules`.
6. Deploy a trusted Cloud Function or Admin SDK script that sets the custom claim `admin: true` only for the real owner/admin account. Do not set this claim from the Android app.
7. Create the initial channel documents: `national`, `barguna`, and `upazila`. Add channel members only after admin approval.

## Security model
- New users must be created with status `pending`.
- Only a trusted admin (Firebase custom claim) can approve users or change channel membership.
- Only approved channel members can access that channel's room/signaling documents.
- Do not publish Firebase service-account JSON or admin credentials in this repository.

## Live audio still required
Firestore rules provide access control for signaling data; they do not carry audio. The next implementation stage must integrate WebRTC (or a managed SFU such as LiveKit), implement push-to-talk audio tracks, and test on multiple Android devices. A working APK must be built and tested after Firebase configuration is supplied.

## Current status
This is a configuration/security scaffold, not a completed walkie-talkie. The existing screen is still a UI demo until authentication, approval UI, signaling, and WebRTC are implemented.
