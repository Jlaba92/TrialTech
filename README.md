# TrialTech (Alpha Release)
- Discrete Trial Training App 
This folder contains:
1. The complete React + TypeScript + Vite source project.
2. CSS packages.
3. JSON packages.
4. Capacitor configuration.
5. Dependency manifest.
6. Starter Stimulus library.

## iPad / Capacitor
The Capacitor packages and `capacitor.config.ts` **is still in development** for the release of TrialTech 1.0.0. as a downloadable application.

## Offline features and limitations
- Imported image/audio blobs are stored in IndexedDB.
- Saved programs and session history are in localStorage.
- The app does not need internet after dependencies are installed and the app is packaged; it does not use online sample images.
- Local browser data is scoped to the app origin; opening a different development URL or deleting app/browser data may make records unavailable.
- This is a **prototype**, not a hardened native storage or a clinical record system.
- Data may be lost if app/browser storage is cleared or the app is uninstalled. No backup/restore, encryption, access control, or validated clinical safeguards are included. Do not enter identifiable learner information.
- Native Capacitor Filesystem and SQLite are **not implemented** in this build. 
