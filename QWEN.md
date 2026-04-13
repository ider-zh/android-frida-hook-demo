# Hook Project - QWEN.md

## Project Overview

This is a **mobile security research lab** focused on JWT authentication analysis. It consists of three interconnected components:

1. **Android App (`android-app/`)** - A Kotlin-based Android client (`com.example.hookapp`) that implements JWT token-based authentication with a FastAPI backend. Features login, token storage in SharedPreferences, and protected profile screens.

2. **API Server (`api-server/`)** - A Python FastAPI backend providing JWT authentication endpoints (`/api/login`, `/api/profile`, `/api/health`). Uses mock users for testing.

3. **Frida Hooks (`frida-hook/`)** - Dynamic instrumentation hooks using Frida to intercept and monitor the Android app's runtime behavior, including JWT token handling, HTTP requests, and SharedPreferences access.

**Primary Use Case**: Security testing and educational demonstration of JWT flow in mobile apps, showing how tokens are created, transmitted, stored, and potentially intercepted.

## Architecture

```
┌─────────────────┐         ┌──────────────────┐
│  Android App    │◄───────►│   API Server     │
│  (Kotlin)       │  HTTP   │   (FastAPI)      │
│  com.example.   │  JWT    │   Port: 18005    │
│  hookapp        │         │                  │
└────────┬────────┘         └──────────────────┘
         │
         │ Frida Instrumentation
         ▼
┌─────────────────┐
│  Frida Hooks    │
│  (Python/JS)    │
│  - Token monitoring
│  - HTTP intercept
│  - Memory analysis
└─────────────────┘
```

## Prerequisites

- **Python 3.10+** (3.13+ for frida-hook)
- **uv** package manager (Python)
- **Android Studio** Hedgehog (2023.1.1) or newer
- **Android SDK 34**, JDK 17
- **Frida server** (for dynamic instrumentation)
- **adb** (Android Debug Bridge)

## Building and Running

### API Server

```bash
cd api-server
uv sync
uv run python main.py
# Server runs on http://0.0.0.0:18005
```

**Test endpoints:**
```bash
# Health check
curl http://localhost:18005/api/health

# Login
curl -X POST http://localhost:18005/api/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'

# Access protected endpoint
curl http://localhost:18005/api/profile \
  -H "Authorization: Bearer <your-token>"
```

### Android App

1. Open `android-app/` folder in Android Studio
2. Sync Gradle project
3. Update API server URL in `RetrofitClient.kt`:
   - Emulator: `http://10.0.2.2:18005/`
   - Physical device: `http://YOUR_PC_IP:18005/`
4. Run via Android Studio or:

```bash
cd android-app
./gradlew assembleDebug
```

### Frida Hooks

**Target device setup:**
```bash
# Emulator
adb push frida-server /data/local/tmp/
adb shell chmod 755 /data/local/tmp/frida-server
adb shell /data/local/tmp/frida-server
```

**Run hooks:**
```bash
cd frida-hook
uv sync
uv run python main.py
# Choose: 1) Spawn & Hook  2) Attach to running

# Or direct Frida CLI:
frida -U -f com.example.hookapp -l hooks.js --no-pause
```

## Mock Users

| Username | Password    |
|----------|-------------|
| admin    | admin123    |
| user1    | password123 |
| test     | test123     |
| a        | a           |

## Key Files

### android-app/
- `app/src/main/java/com/example/hookapp/` - Main Kotlin source files
  - `MainActivity.kt` - Login screen
  - `ProfileActivity.kt` - Protected profile screen
  - `ApiService.kt` - Retrofit API interface
  - `RetrofitClient.kt` - Retrofit singleton with BASE_URL
  - `Models.kt` - Data classes
  - `PrefsManager.kt` - SharedPreferences helper
- `build.gradle.kts` - Build configuration (AGP 8.4.0, Kotlin 1.9.22)

### api-server/
- `main.py` - FastAPI application with JWT auth
- `test_api.py` - API tests
- `pyproject.toml` - Python dependencies (FastAPI, uvicorn, PyJWT)

### frida-hook/
- `hooks.js` - Standalone Frida JavaScript hooks (comprehensive)
- `main.py` - Python launcher with embedded hooks
- `pyproject.toml` - Python dependencies (frida 16.5.7, frida-tools 13.6.0)

## Hooked Components

| Component | Methods Hooked | Purpose |
|-----------|---------------|---------|
| `PrefsManager` | `saveToken`, `getToken`, `isLoggedIn` | Monitor JWT token storage |
| `RetrofitClient` | `getApiService` | Track API client creation |
| `OkHttp RealCall` | `enqueue` | Intercept all HTTP requests |
| `MainActivity` | `login`, `navigateToProfile` | Monitor login flow |
| `ProfileActivity` | `onCreate`, `loadProfile` | Monitor profile access |
| `SharedPreferences` | `putString` | Track credential storage |
| `StringBuilder` | `toString` | Detect auth data in memory |

## Development Conventions

- **Android**: Kotlin-first, Material Design, Retrofit for networking
- **Backend**: FastAPI with Pydantic models, JWT via PyJWT
- **Frida**: JavaScript hooks with emoji-annotated console output for readability
- **Package Management**: `uv` for Python, Gradle for Android
- **Python Index**: Custom PyPI mirror (`pypi.tuna.tsinghua.edu.cn`) for frida-hook

## Technology Stack

| Component | Technologies |
|-----------|-------------|
| Android App | Kotlin, Android SDK 34, Retrofit, OkHttp, Material Design |
| API Server | Python, FastAPI, uvicorn, PyJWT, Pydantic |
| Frida Hooks | Python, Frida 16.5.7, JavaScript |
| Build Tools | Gradle 8.4, uv |

## Security Notes

- `SECRET_KEY` in API server is hardcoded for testing only
- Mock users stored in plaintext
- SharedPreferences used for token storage (not encrypted)
- This project is designed for **educational/security research purposes** to demonstrate mobile app security concepts
