# BARGUNA VOICE WALKIE TALKIE (Android)

Initial Android UI prototype for the Barguna Voice journalist communication app.

## Included
- Native Android Kotlin + Jetpack Compose project
- Channel selection UI
- Push-to-talk demo button
- Internet and microphone permissions declared

## Not yet connected
This is **not a working radio service yet**. Live voice requires a secure backend and real-time audio transport (for example WebRTC), user sign-in, admin approval, channel membership rules, and a signaling service. The demo button does not record or transmit audio.

## Admin-only access plan
1. User requests an account.
2. Admin reviews and approves the account.
3. Backend issues an authenticated session only after approval.
4. Backend verifies channel membership before allowing audio publish/subscribe.

Never put admin credentials, Firebase service-account keys, or private API secrets in the Android app or public repository.

## Build
Open this folder in Android Studio, allow Gradle sync, then use Build > Build Bundle(s) / APK(s) > Build APK(s).
