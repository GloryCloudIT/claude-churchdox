# ChurchDox Mobile App

React Native mobile app built with Expo for iOS and Android.

## Setup

```bash
npm install
```

## Development

```bash
# Start development server
npm start

# Run on iOS simulator
npm run ios

# Run on Android emulator
npm run android
```

## Build for Production

### iOS

```bash
# Using EAS Build
eas build --platform ios --profile production
```

### Android

```bash
# Using EAS Build
eas build --platform android --profile production
```

## Environment Variables

Create `.env` file:

```
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

## Features

- Investigation creation with 4 formats
- Scripture reading (KJV)
- Magazine browsing
- Account management
- Offline draft saving
- Touch guards to prevent accidental navigation
