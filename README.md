# Attendance & ICA Tracker

A React Native application designed for university students to track their class attendance and In-Course Assessment (ICA) marks.

## Features

- **Attendance Tracking**: Add multiple subjects, log the number of attended lectures versus total lectures, and automatically calculate your attendance percentage. Visual indicators (green/red circles) show if your attendance is above or below the 80% threshold.
- **ICA Marks Tracking**: Keep track of your In-Course Assessments (ICA 1, 2, and 3) for both Theory and Practical subjects. Automatically calculates your final ICA mark based on your best scores.
- **Local Storage**: All data is saved directly on your device using `@react-native-async-storage/async-storage`.
- **Theme Toggle**: Simply tap the header to seamlessly switch between Light and Dark mode.

## Technologies Used

- [React Native](https://reactnative.dev/) (v0.79.1)
- TypeScript
- `@react-native-async-storage/async-storage` for local persistence
- `react-native-dropdown-picker` for subject type selection

## Getting Started

> **Note**: Make sure you have completed the [Set Up Your Environment](https://reactnative.dev/docs/set-up-your-environment) guide before proceeding.

### Installation

1. Install dependencies:
   ```sh
   npm install
   ```

2. For iOS, install CocoaPods:
   ```sh
   cd ios
   pod install
   cd ..
   ```

### Running the App

To start the Metro dev server:
```sh
npm start
```

**For Android:**
```sh
npm run android
```

**For iOS (Simulator or Physical Device):**
```sh
npm run ios
```
*(Note: If running on a physical iOS device for the first time, you may need to go to **Settings > General > VPN & Device Management** on your iPhone to trust your Apple Developer certificate).*

## Testing

This project uses Jest for testing. You can run the test suite with:

```sh
npm test
```

## Developer

Developed by Imalka Randev
