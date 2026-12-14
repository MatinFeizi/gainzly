# Gainzly – Fitness Tracking Application

A mobile workout tracker developed for IKT205 (Application Development) at the University of Agder (UiA) in spring 2025. Inspired by Lyfta and other fitness apps, Gainzly focuses on workout planning, logging and progress tracking.

This is a portfolio snapshot of a student project completed in May 2025, not a maintained or production-ready application. The original Android build was distributed through Google Play internal testing, not publicly released.

## Application Demonstration

[![Watch the Gainzly Demo](https://img.youtube.com/vi/fSGeCHOVW9Q/0.jpg)](https://www.youtube.com/watch?v=fSGeCHOVW9Q)

[Watch the full demonstration on YouTube](https://www.youtube.com/watch?v=fSGeCHOVW9Q)

Original narrated demonstration recorded in May 2025 by Matin Feizi and Kha Manh Doan as part of IKT205 Application Development at the University of Agder (UiA).


## Application Screenshots

<p align="center">
  <img src="screenshots/home.png" width="250" />
  <img src="screenshots/workout.png" width="250" />
  <img src="screenshots/progress.png" width="250" />
</p>

Original application screenshots from May 2025.


## Features

- Email/password registration and login
- Editable workout plans based on common training splits
- Workout logging (sets, reps and weights), volume and duration calculations
- Workout history, exercise progress charts and streak tracking
- Upcoming workout previews with embedded exercise videos
- Daily workout reminders (subject to device and build support)

## Technologies

React Native 0.79.2, React 19, Expo SDK 53, JavaScript, Firebase Authentication, Cloud Firestore, React Navigation, AsyncStorage, Chart Kit, Expo Notifications and YouTube iframe integration.

## Development setup

The historical dependency versions are preserved. The snapshot has not been rebuilt or tested after the portfolio changes.

1. Install Node.js compatible with Expo SDK 53 and npm.
2. Run `npm ci` in the repository root.
3. Create your own Firebase project and register a web app. Enable email/password authentication and create a Cloud Firestore database. Configure restrictive Firestore rules for authenticated users; do not use open production rules.
4. Copy `.env.example` to `.env` and fill in your Firebase web app configuration. `EXPO_PUBLIC_` values are included in the client bundle; never put service account keys or other private credentials in them.
5. Run `npx expo start` with a compatible Android emulator or device. Some features, particularly notifications, may require a native development build. For EAS, link your own project and set a unique application ID before building.

## Contributors

- Matin Feizi – primary application implementation, Firebase integration and Android deployment.
- Kha Manh Doan – early planning, UI sketches, code review, testing and documentation.

## Portfolio changes and limitations

Original Firebase project configuration and Expo project association were removed. The Android package identifier is a placeholder. The bundled custom font was omitted because redistribution terms have not been verified; the app uses system fonts instead. Editor metadata and internal submission materials are excluded. Original feature logic and dependency versions are otherwise preserved.

The original project used manual testing, supports one active workout plan and has limited offline support. There is no automated test suite. The included image assets should be reviewed for redistribution rights before public sharing. No open-source license has been assigned; obtain contributor permission before redistributing the project.
