# Hook - Mobile Security Research Lab

A hands-on project for analyzing JWT authentication flows in Android applications. This lab combines a fully functional Android app, a FastAPI backend, and Frida-based dynamic instrumentation hooks for security research and education.

## Architecture

```
┌─────────────────────┐         ┌──────────────────────┐
│   Android App       │◄───────►│   API Server         │
│   (Kotlin)          │  HTTP   │   (FastAPI + JWT)    │
│   com.example.      │  JWT    │   Port: 18005        │
│   hookapp           │         │                      │
└──────────┬──────────┘         └──────────────────────┘
           │
           │ Frida Instrumentation
           ▼
┌─────────────────────┐
│   Frida Hooks       │
│   (Python + JS)     │
│   • Token monitoring│
│   • HTTP intercept  │
│   • Memory analysis │
└─────────────────────┘
```

## Project Structure

```
hook/
├── android-app/          # Android Kotlin client
│   ├── app/src/main/java/com/example/hookapp/
│   │   ├── MainActivity.kt       # Login screen
│   │   ├── ProfileActivity.kt    # Protected profile screen
│   │   ├── ApiService.kt         # Retrofit API interface
│   │   ├── RetrofitClient.kt     # Retrofit singleton
│   │   ├── Models.kt             # Data classes
│   │   └── PrefsManager.kt       # SharedPreferences helper
│   └── build.gradle.kts
├── api-server/           # FastAPI backend with JWT
│   ├── main.py           # Server implementation
│   ├── test_api.py       # API tests
│   └── pyproject.toml
├── frida-hook/          # Dynamic instrumentation hooks
│   ├── hooks.js         # Standalone Frida JS hooks
│   ├── main.py          # Python launcher (interactive)
│   └── pyproject.toml
└── README.md
```

## Prerequisites

- **Python 3.10+** (3.13+ for frida-hook)
- **[uv](https://github.com/astral-sh/uv)** package manager
- **Android Studio** Hedgehog (2023.1.1) or newer
- **Android SDK 34**, JDK 17
- **Frida server** (for dynamic instrumentation)
- **adb** (Android Debug Bridge)

## Quick Start

### 1. Start the API Server

```bash
cd api-server
uv sync
uv run python main.py
```

Server runs on `http://0.0.0.0:18005`.

**Test with curl:**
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

### 2. Build & Run the Android App

1. Open `android-app/` in Android Studio
2. Sync Gradle project
3. Update the API server URL in `RetrofitClient.kt`:
   - Emulator: `http://10.0.2.2:18005/`
   - Physical device: `http://YOUR_PC_IP:18005/`
4. Run via Android Studio or:

```bash
cd android-app
./gradlew assembleDebug
```

### 3. Run Frida Hooks

**Set up target device:**
```bash
# Push frida-server to emulator
adb push frida-hook/frida-server /data/local/tmp/
adb shell chmod 755 /data/local/tmp/frida-server
adb shell /data/local/tmp/frida-server
```

**Run hooks:**
```bash
cd frida-hook
uv sync
uv run python main.py
# Choose: 1) Spawn & Hook  2) Attach to running

# Or use Frida CLI directly:
frida -U -f com.example.hookapp -l hooks.js --no-pause
```

## Mock Users

| Username | Password    |
|----------|-------------|
| admin    | admin123    |
| user1    | password123 |
| test     | test123     |
| a        | a           |

## Frida Hook Coverage

| Component | Methods Hooked | Purpose |
|-----------|---------------|---------|
| `PrefsManager` | `saveToken`, `getToken`, `isLoggedIn` | Monitor JWT token storage |
| `RetrofitClient` | `getApiService` | Track API client creation |
| `OkHttp RealCall` | `enqueue` | Intercept all HTTP requests |
| `MainActivity` | `login`, `navigateToProfile` | Monitor login flow |
| `ProfileActivity` | `onCreate`, `loadProfile` | Monitor profile access |
| `SharedPreferences` | `putString` | Track credential storage |
| `StringBuilder` | `toString` | Detect auth data in memory |

**Example output:**
```
[✅ Frida hooks loaded successfully for HookApp]

[🔐 MainActivity.login]
  Username: admin
  Password: admin123

[📡 OkHttp Call.enqueue]
  Method: POST
  URL: http://192.168.1.2:18005/api/login
  Headers:
    Content-Type: application/json

[🔑 PrefsManager.saveToken]
  Token: eyJhbGciOiJIUzI1NiIs...
  JWT Payload: {"sub":"admin","exp":1775409565}
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/login` | Authenticate and get JWT token |
| `GET` | `/api/profile` | Get user profile (requires Bearer token) |
| `GET` | `/api/health` | Health check |

## Technology Stack

| Component | Technologies |
|-----------|-------------|
| Android App | Kotlin, Android SDK 34, Retrofit, OkHttp, Material Design |
| API Server | Python, FastAPI, uvicorn, PyJWT, Pydantic |
| Frida Hooks | Python, Frida 16.5.7, frida-tools 13.6.0, JavaScript |
| Build Tools | Gradle 8.4, uv |

## Security Notes

This project is designed for **educational and security research purposes**. It demonstrates:

- JWT token creation and validation
- Token storage in SharedPreferences
- Bearer token authentication flow
- How sensitive data flows through a mobile app
- Common security weaknesses (hardcoded secrets, unencrypted storage)

It is **not** production-ready. For production use, consider:
- Secure secret management (environment variables, KMS)
- Encrypted token storage (Android Keystore)
- Certificate pinning
- Proper password hashing (bcrypt, argon2)

## License

This project is for educational and research purposes.
