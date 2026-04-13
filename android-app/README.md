# HookApp - Android JWT Login Client

A simple Android app that demonstrates JWT token-based authentication with a FastAPI backend.

## Features

- User login with username/password
- JWT token storage in SharedPreferences
- Protected profile screen with token validation
- Automatic logout on token expiry
- Clean Material Design UI

## Prerequisites

- Android Studio Hedgehog (2023.1.1) or newer
- Android SDK 34
- JDK 17
- Gradle 8.2+ (wrapper included)

## Compatibility

- **AGP**: 8.2.0
- **Gradle**: 8.2
- **Kotlin**: 1.9.20
- **Java**: 17

## Setup

1. Open the `android-app` folder in Android Studio
2. Sync Gradle project
3. Update the API server URL in `RetrofitClient.kt`:
   - For emulator: `http://10.0.2.2:8000/`
   - For physical device: `http://YOUR_PC_IP:8000/`

## Build & Run

```bash
# From android-app directory
./gradlew assembleDebug

# Or use Android Studio: Run > Run 'app'
```

## Test Credentials

| Username | Password    |
|----------|-------------|
| admin    | admin123    |
| user1    | password123 |
| test     | test123     |

## Project Structure

```
app/src/main/java/com/example/hookapp/
├── MainActivity.kt          # Login screen
├── ProfileActivity.kt       # Profile screen (protected)
├── ApiService.kt            # Retrofit API interface
├── RetrofitClient.kt        # Retrofit singleton
├── Models.kt                # Data classes
└── PrefsManager.kt          # SharedPreferences helper
```

## Notes

- App icon uses `@drawable/ic_launcher_foreground` (vector drawable)
- For production, consider using Android Studio's Image Asset Studio to generate proper launcher icons

## API Endpoints Used

- `POST /api/login` - Authenticate and get JWT token
- `GET /api/profile` - Get user profile (requires Bearer token)
