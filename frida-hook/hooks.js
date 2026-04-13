/**
 * Frida hooks for HookApp (com.example.hookapp)
 *
 * Usage:
 *   frida -U -f com.example.hookapp -l hooks.js --no-pause
 *   frida -U -n HookApp -l hooks.js
 *
 * Hooks:
 *   - PrefsManager: token save/get/isLoggedIn
 *   - RetrofitClient: BASE_URL, apiService access
 *   - OkHttp RealCall.enqueue: intercept all HTTP requests
 *   - MainActivity: login(), navigateToProfile()
 *   - ProfileActivity: onCreate(), loadProfile()
 *   - SharedPreferences: putString (token/username)
 *   - StringBuilder: detect auth data in memory
 */

'use strict';

if (typeof Java === 'undefined') {
    console.error('[!] Java runtime not available. Make sure the app uses Java/Kotlin.');
    console.error('[!] Try: frida -U -f com.example.hookapp --no-pause -l hooks.js');
} else {
Java.perform(function () {

    // ==========================================
    // 1. Hook PrefsManager – Token Storage
    // ==========================================
    var PrefsManager = Java.use('com.example.hookapp.PrefsManager');

    PrefsManager.saveToken.implementation = function (token) {
        console.log('\n[🔑 PrefsManager.saveToken]');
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
        console.log('\n[🔑 PrefsManager.getToken]');
        console.log('  Returned: ' + (result || 'null'));
        return result;
    };

    PrefsManager.isLoggedIn.implementation = function () {
        var result = this.isLoggedIn();
        console.log('\n[🔑 PrefsManager.isLoggedIn]');
        console.log('  Returned: ' + result);
        return result;
    };

    // ==========================================
    // 2. Hook RetrofitClient – Network Config
    // ==========================================
    var RetrofitClient = Java.use('com.example.hookapp.RetrofitClient');

    RetrofitClient.getApiService.implementation = function () {
        console.log('\n[🌐 RetrofitClient.getApiService]');
        console.log('  ApiService instance accessed');
        return this.getApiService();
    };

    // ==========================================
    // 3. Hook OkHttp Call.enqueue – All HTTP Requests
    // ==========================================
    var RealCall = Java.use('okhttp3.internal.connection.RealCall');

    RealCall.enqueue.implementation = function (callback) {
        var request = this.request();
        console.log('\n[📡 OkHttp Call.enqueue]');
        console.log('  Method: ' + request.method());
        console.log('  URL: ' + request.url());

        var headers = request.headers();
        var headerStr = '';
        var names = headers.names();
        var size = headers.size();
        for (var i = 0; i < size; i++) {
            var name = names.get(i);
            headerStr += '    ' + name + ': ' + headers.get(name) + '\n';
        }
        if (headerStr) {
            console.log('  Headers:\n' + headerStr);
        }

        var body = request.body();
        if (body != null) {
            console.log('  Body: ' + body);
        }

        return this.enqueue(callback);
    };

    // ==========================================
    // 4. Hook MainActivity – Login Flow
    // ==========================================
    var MainActivity = Java.use('com.example.hookapp.MainActivity');

    MainActivity['login'].implementation = function (username, password) {
        console.log('\n[🔐 MainActivity.login]');
        console.log('  Username: ' + username);
        console.log('  Password: ' + password);
        return this.login(username, password);
    };

    MainActivity['navigateToProfile'].implementation = function () {
        console.log('\n[🚶 MainActivity.navigateToProfile]');
        console.log('  Navigating to profile...');
        return this.navigateToProfile();
    };

    // ==========================================
    // 5. Hook ProfileActivity – Profile Access
    // ==========================================
    var ProfileActivity = Java.use('com.example.hookapp.ProfileActivity');

    ProfileActivity['onCreate'].implementation = function (bundle) {
        console.log('\n[📱 ProfileActivity.onCreate]');
        console.log('  Profile activity starting...');
        return this.onCreate(bundle);
    };

    ProfileActivity['loadProfile'].implementation = function () {
        console.log('\n[👤 ProfileActivity.loadProfile]');
        console.log('  Loading profile data...');
        return this.loadProfile();
    };

    // ==========================================
    // 6. Hook SharedPreferences writes
    // ==========================================
    var SharedPreferencesEditor = Java.use('android.content.SharedPreferences$Editor');

    SharedPreferencesEditor.putString.implementation = function (key, value) {
        if (key === 'access_token' || key === 'username') {
            console.log('\n[💾 SharedPreferences.putString]');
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
            console.log('\n[📝 StringBuilder.toString]');
            console.log('  Contains auth data: ' + result.substring(0, 200));
        }
        return result;
    };

    console.log('\n[✅ Frida hooks loaded successfully for HookApp]\n');
});
} // end else Java check
