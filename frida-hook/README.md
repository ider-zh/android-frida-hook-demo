# Frida Hooks for HookApp

Frida-based dynamic instrumentation hooks for the HookApp Android application.

## Prerequisites

- Python 3.13+
- `uv` package manager
- Frida server running on target device (emulator or physical phone)
- HookApp installed on target device

## Setup

```bash
# Install dependencies
uv sync

# Or manually
uv pip install frida frida-tools
```

## Target Device Setup

### Emulator
```bash
# Push frida-server to emulator
adb push frida-server /data/local/tmp/
adb shell chmod 755 /data/local/tmp/frida-server
adb shell /data/local/tmp/frida-server
```

### Physical Device (Rooted)
```bash
adb root
adb shell /data/local/tmp/frida-server &
```

## Usage

### Option 1: Python Script (Interactive)

```bash
uv run python main.py
```

You'll be prompted to choose:
1. **Spawn & Hook** - Fresh start of the app with hooks attached
2. **Attach** - Hook into an already running instance

### Option 2: Direct Frida CLI

```bash
# Spawn app and hook
frida -U -f com.example.hookapp -l hooks.js --no-pause

# Attach to running app
frida -U -n HookApp -l hooks.js
```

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

## Example Output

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
    User-Agent: okhttp/4.12.0

  Body: {"username":"admin","password":"admin123"}

[🔑 PrefsManager.saveToken]
  Token: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
  JWT Payload: {"sub":"admin","exp":1775409565}

[💾 SharedPreferences.putString]
  Key: access_token
  Value: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

[🚶 MainActivity.navigateToProfile]
  Navigating to profile...
```

## Modifying Hooks

Edit `hooks.js` to add/remove hooks. Key patterns:

```javascript
// Hook a method
var MyClass = Java.use('com.example.hookapp.MyClass');
MyClass.myMethod.implementation = function (arg1, arg2) {
    console.log('\n[🔧 MyClass.myMethod]');
    console.log('  Arg1: ' + arg1);
    console.log('  Arg2: ' + arg2);
    
    // Call original
    var result = this.myMethod(arg1, arg2);
    
    console.log('  Result: ' + result);
    return result;
};
```

## Troubleshooting

| Issue | Solution |
|-------|----------|
| `Frida server is not running` | Start frida-server on device |
| `Process not found` | Make sure app is installed and running |
| `Permission denied` | Ensure device is rooted / emulator |
| `Module not found` | Check app package name matches |

## File Structure

```
frida-hook/
├── main.py          # Python launcher (interactive mode)
├── hooks.js         # Standalone Frida JavaScript hooks
├── pyproject.toml   # Python dependencies
└── README.md        # This file
```
