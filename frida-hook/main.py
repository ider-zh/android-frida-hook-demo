"""
Frida hook script for HookApp (com.example.hookapp)

Targets:
- PrefsManager (token storage)
- RetrofitClient (network client / BASE_URL)
- ApiService (login & profile API calls)
- MainActivity (login flow)

Usage:
    frida -U -f com.example.hookapp -l hooks.js --no-pause
    or
    python main.py
"""

import frida
import sys
import json
from pathlib import Path

# ──────────────────────────────────────────────
# Frida JavaScript Hooks
# ──────────────────────────────────────────────
HOOKS_JS = """
'use strict';
console.log("[*] 脚本已加载，正在等待 Java 环境...");

Java.perform(function () {
    console.log("✅ Java 环境已就绪！");

    // ==========================================
    // 1. Hook PrefsManager – Token Storage
    // ==========================================
    var PrefsManager = Java.use('com.example.hookapp.PrefsManager');

    PrefsManager.saveToken.implementation = function (token) {
        console.log('\\n[🔑 PrefsManager.saveToken]');
        console.log('  Token: ' + token);
        try {
            var parts = token.split('.');
            if (parts.length === 3) {
                var utf8 = Java.use('java.lang.String').$new(
                    Java.use('android.util.Base64').decode(parts[1], 0), 'UTF-8'
                );
                console.log('  JWT Payload: ' + utf8);
            }
        } catch (e) {
            console.log('  [!] Could not decode JWT: ' + e.message);
        }
        return this.saveToken(token);
    };

    PrefsManager.getToken.implementation = function () {
        var result = this.getToken();
        console.log('\\n[🔑 PrefsManager.getToken]');
        console.log('  Returned: ' + (result || 'null'));
        return result;
    };

    PrefsManager.isLoggedIn.implementation = function () {
        var result = this.isLoggedIn();
        console.log('\\n[🔑 PrefsManager.isLoggedIn]');
        console.log('  Returned: ' + result);
        return result;
    };

    // ==========================================
    // 2. Hook RetrofitClient – Network Config
    // ==========================================
    var RetrofitClient = Java.use('com.example.hookapp.RetrofitClient');

    RetrofitClient.getApiService.implementation = function () {
        console.log('\\n[🌐 RetrofitClient.getApiService]');
        console.log('  ApiService instance accessed');
        return this.getApiService();
    };

    

    // ==========================================
    // 4. Hook MainActivity – Login Flow
    // ==========================================
    var MainActivity = Java.use('com.example.hookapp.MainActivity');

    MainActivity['login'].implementation = function (username, password) {
        console.log('\\n[🔐 MainActivity.login]');
        console.log('  Username: ' + username);
        console.log('  Password: ' + password);
        return this.login(username, password);
    };

    MainActivity['navigateToProfile'].implementation = function () {
        console.log('\\n[🚶 MainActivity.navigateToProfile]');
        console.log('  Navigating to profile...');
        return this.navigateToProfile();
    };

    // ==========================================
    // 5. Hook ProfileActivity – Profile Access
    // ==========================================
    var ProfileActivity = Java.use('com.example.hookapp.ProfileActivity');

    ProfileActivity['onCreate'].implementation = function (bundle) {
        console.log('\\n[📱 ProfileActivity.onCreate]');
        console.log('  Profile activity starting...');
        return this.onCreate(bundle);
    };

    ProfileActivity['loadProfile'].implementation = function () {
        console.log('\\n[👤 ProfileActivity.loadProfile]');
        console.log('  Loading profile data...');
        return this.loadProfile();
    };

    // ==========================================
    // 6. Hook SharedPreferences writes
    // ==========================================
    var SharedPreferencesEditor = Java.use('android.content.SharedPreferences$Editor');

    SharedPreferencesEditor.putString.implementation = function (key, value) {
        if (key === 'access_token' || key === 'username') {
            console.log('\\n[💾 SharedPreferences.putString]');
            console.log('  Key: ' + key);
            console.log('  Value: ' + value);
        }
        return this.putString(key, value);
    };

    // ==========================================
    // 7. Hook StringBuilder – Detect Auth Data in Memory
    // ==========================================
    var StringBuilder = Java.use('java.lang.StringBuilder');
    StringBuilder.toString.implementation = function () {
        var result = this.toString();
        if (result.includes('access_token') || result.includes('Bearer')) {
            console.log('\\n[📝 StringBuilder.toString]');
            console.log('  Contains auth data: ' + result.substring(0, 200));
        }
        return result;
    };

    console.log('\\n[✅ Frida hooks loaded successfully for HookApp]\\n');
});
"""

def on_message(message, data):
    """Handle messages from Frida script."""
    if message["type"] == "send":
        print(f"[*] {message['payload']}")
    elif message["type"] == "error":
        print(f"[!] Error: {message['stack']}")
    else:
        print(f"[?] Unknown message: {message}")


def attach_to_device(package_name: str, script_content: str):
    """Attach Frida to the target app on a connected device."""
    try:
        device = frida.get_usb_device(timeout=5)
        print(f"[+] Connected to device: {device.name}")
    except Exception as e:
        print(f"[!] Could not connect to USB device: {e}")
        sys.exit(1)

    print(f"[*] Spawning {package_name}...")
    pid = device.spawn([package_name])
    session = device.attach(pid)

    script = session.create_script(script_content)
    script.on("message", on_message)
    script.load()

    device.resume(pid)
    print("[+] Hooks active. Ctrl+C to stop.")
    sys.stdin.read()


def attach_to_running(package_name: str, script_content: str):
    """Attach to an already running app."""
    try:
        device = frida.get_usb_device(timeout=5)
    except Exception:
        device = frida.get_local_device()

    session = device.attach(package_name)
    script = session.create_script(script_content)
    script.on("message", on_message)
    script.load()
    print("[+] Hooks active. Ctrl+C to stop.")
    sys.stdin.read()


def main():
    package_name = "com.example.hookapp"
    print("Choose mode: 1) Spawn  2) Attach")
    choice = input("Choice [1]: ").strip() or "1"

    if choice == "1":
        attach_to_device(package_name, HOOKS_JS)
    else:
        attach_to_running(package_name, HOOKS_JS)


if __name__ == "__main__":
    main()
