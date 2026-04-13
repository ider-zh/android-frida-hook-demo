/**
 * Advanced Frida hooks for HookApp
 *
 * Security testing hooks:
 *   - Token interception and manipulation
 *   - SSL pinning bypass (if added later)
 *   - Request/Response modification
 *   - Credential extraction
 *
 * Usage:
 *   frida -U -f com.example.hookapp -l hooks_advanced.js --no-pause
 */

'use strict';

if (typeof Java === 'undefined' || !Java.available) {
    console.error('[!] Java runtime not available.');
    setTimeout(function() {
        if (Java.available) {
            loadHooks();
        }
    }, 1000);
} else {
    loadHooks();
}

function loadHooks() {
Java.perform(function () {

    // ==========================================
    // 1. TOKEN INTERCEPTION & MANIPULATION
    // ==========================================
    console.log('\n[🔓 Advanced Hooks Loaded]\n');

    var PrefsManager = Java.use('com.example.hookapp.PrefsManager');
    var SharedPreferencesEditor = Java.use('android.content.SharedPreferences$Editor');

    // Hook token save - log and optionally replace with fake token
    var FAKE_TOKEN = Java.use('java.lang.String').$new(
        'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.' +
        'eyJzdWIiOiJoYWNrZXIiLCJleHAiOjk5OTk5OTk5OTl9.' +
        'FAKE_SIGNATURE'
    );

    var HIJACK_SAVE = false; // Set to true to replace saved token

    PrefsManager.saveToken.implementation = function (token) {
        console.log('\n[🔑 PrefsManager.saveToken]');
        console.log('  Original Token: ' + token);

        // Decode JWT payload
        try {
            var parts = token.split('.');
            if (parts.length === 3) {
                var payload = Java.use('java.lang.String').$new(
                    Java.use('android.util.Base64').decode(parts[1], 0), 'UTF-8'
                );
                console.log('  JWT Payload: ' + payload);
            }
        } catch (e) {}

        if (HIJACK_SAVE) {
            console.log('  [!] HIJACKING: Replacing with fake token');
            return this.saveToken(FAKE_TOKEN);
        }

        return this.saveToken(token);
    };

    // Hook token retrieval - optionally return fake token
    var HIJACK_GET = false; // Set to true to return fake token

    PrefsManager.getToken.implementation = function () {
        var result = this.getToken();
        console.log('\n[🔑 PrefsManager.getToken]');
        console.log('  Original: ' + (result ? result.substring(0, 50) + '...' : 'null'));

        if (HIJACK_GET && result) {
            console.log('  [!] HIJACKING: Returning fake token');
            return FAKE_TOKEN;
        }

        return result;
    };

    // ==========================================
    // 2. CREDENTIAL INTERCEPTION
    // ==========================================
    var MainActivity = Java.use('com.example.hookapp.MainActivity');

    MainActivity['login'].implementation = function (username, password) {
        console.log('\n[🔐 MainActivity.login - CREDENTIALS CAPTURED]');
        console.log('  ╔══════════════════════════════════════╗');
        console.log('  ║ Username: ' + username);
        console.log('  ║ Password: ' + password);
        console.log('  ╚══════════════════════════════════════╝');
        return this.login(username, password);
    };

    // ==========================================
    // 3. HTTP REQUEST/RESPONSE INTERCEPTION
    // ==========================================
    var RealCall = Java.use('okhttp3.internal.connection.RealCall');
    var Response = Java.use('okhttp3.Response');

    // Intercept HTTP requests
    RealCall.enqueue.implementation = function (callback) {
        var request = this.request();
        console.log('\n[📡 HTTP Request]');
        console.log('  ' + request.method() + ' ' + request.url());

        // Log Authorization header
        var authHeader = request.header('Authorization');
        if (authHeader) {
            console.log('  Authorization: ' + authHeader);
        }

        return this.enqueue(callback);
    };

    // ==========================================
    // 4. SHARED PREFERENCES MONITORING
    // ==========================================
    var editorPutString = SharedPreferencesEditor.putString;

    editorPutString.implementation = function (key, value) {
        if (key === 'access_token' || key === 'username') {
            console.log('\n[💾 SharedPreferences]');
            console.log('  Writing: ' + key + ' = ' +
                       (value.length > 60 ? value.substring(0, 60) + '...' : value));
        }
        return this.putString(key, value);
    };

    // ==========================================
    // 5. ACTIVITY FLOW TRACKING
    // ==========================================
    var ProfileActivity = Java.use('com.example.hookapp.ProfileActivity');

    ProfileActivity['onCreate'].implementation = function (savedInstanceState) {
        console.log('\n[📱 ProfileActivity started]');
        console.log('  [!] User has valid token - bypassed login!');
        return this.onCreate(savedInstanceState);
    };

    // ==========================================
    // 6. STRING MANIPULATION MONITORING
    // ==========================================
    var StringBuilder = Java.use('java.lang.StringBuilder');
    StringBuilder.toString.implementation = function () {
        var result = this.toString();
        if (result.includes('access_token') ||
            result.includes('Bearer ') ||
            result.includes('admin') ||
            result.includes('password')) {
            console.log('\n[📝 String detected]: ' +
                       result.substring(0, 150));
        }
        return result;
    };

    console.log('\n[✅ All advanced hooks active]\n');
    console.log('Configuration:');
    console.log('  HIJACK_SAVE: ' + HIJACK_SAVE);
    console.log('  HIJACK_GET:  ' + HIJACK_GET);
    console.log('');
});
} // end loadHooks
