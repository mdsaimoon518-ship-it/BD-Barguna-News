# Getbook

Getbook is a separate social-network project. It must use its own Firebase project and must not reuse Barguna Voice credentials, databases, or storage.

## Backend services
- Firebase Authentication (email/password; enable email verification before public launch)
- Cloud Firestore for profiles, posts, likes, comments, friend requests, conversations, messages, and notifications
- Firebase Storage for avatars and post media
- Firebase Hosting or GitHub Pages for the web client

## Setup state
The repository contains security-rule templates and a web config template. A real Firebase project has not yet been provisioned or connected, so shared accounts, cross-device posts, uploads, and chat are not active yet.

## Firebase project setup
1. Create a brand-new Firebase project named Getbook (not the Barguna Voice project).
2. Register a Web app and copy its public web configuration into `firebase-config.js`.
3. Enable Email/Password in Authentication.
4. Create the Firestore database in production mode.
5. Enable Cloud Storage.
6. Deploy `firestore.rules` and `storage.rules` from the repository root.

Do not publish service-account JSON files or private server credentials in this repository.
