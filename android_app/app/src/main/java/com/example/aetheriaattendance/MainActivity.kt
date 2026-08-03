package com.example.aetheriaattendance

import android.Manifest
import android.annotation.SuppressLint
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import android.webkit.JavascriptInterface
import android.webkit.PermissionRequest
import android.webkit.WebChromeClient
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.content.ContextCompat
import com.example.aetheriaattendance.location.LocationService
import com.example.aetheriaattendance.theme.AetheriaAttendanceTheme

class MainActivity : ComponentActivity() {

    private val backgroundLocationLauncher = registerForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { isGranted ->
        // Background location permission result
    }

    private val permissionsLauncher = registerForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) { permissions ->
        val fineLocationGranted = permissions[Manifest.permission.ACCESS_FINE_LOCATION] ?: false
        if (fineLocationGranted && Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            // Request background location only after foreground is granted
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_BACKGROUND_LOCATION) != PackageManager.PERMISSION_GRANTED) {
                backgroundLocationLauncher.launch(Manifest.permission.ACCESS_BACKGROUND_LOCATION)
            }
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        
        requestRequiredPermissions()

        setContent {
            AetheriaAttendanceTheme {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = MaterialTheme.colorScheme.background
                ) {
                    MainNavigation()
                }
            }
        }
    }

    private fun requestRequiredPermissions() {
        val permissionsToRequest = mutableListOf(
            Manifest.permission.ACCESS_FINE_LOCATION,
            Manifest.permission.ACCESS_COARSE_LOCATION,
            Manifest.permission.CAMERA,
            Manifest.permission.RECORD_AUDIO
        )
        
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            permissionsToRequest.add(Manifest.permission.POST_NOTIFICATIONS)
        }
        
        val missingPermissions = permissionsToRequest.filter {
            ContextCompat.checkSelfPermission(this, it) != PackageManager.PERMISSION_GRANTED
        }
        
        if (missingPermissions.isNotEmpty()) {
            permissionsLauncher.launch(missingPermissions.toTypedArray())
        } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_BACKGROUND_LOCATION) != PackageManager.PERMISSION_GRANTED) {
                backgroundLocationLauncher.launch(Manifest.permission.ACCESS_BACKGROUND_LOCATION)
            }
        }
    }

    inner class WebAppInterface(private val context: Context) {
        @JavascriptInterface
        fun startTrackingWithGeofence(userId: String, lat: Double, lng: Double, radius: Double) {
            val prefs = context.getSharedPreferences("AetheriaPrefs", Context.MODE_PRIVATE)
            prefs.edit().apply {
                putString("USER_ID", userId)
                putLong("TARGET_LAT", java.lang.Double.doubleToRawLongBits(lat))
                putLong("TARGET_LNG", java.lang.Double.doubleToRawLongBits(lng))
                putFloat("TARGET_RADIUS", radius.toFloat())
            }.apply()
            
            Intent(context, LocationService::class.java).apply {
                action = LocationService.ACTION_START
                ContextCompat.startForegroundService(context, this)
            }
        }

        @JavascriptInterface
        fun startTracking(userId: String) {
            val prefs = context.getSharedPreferences("AetheriaPrefs", Context.MODE_PRIVATE)
            prefs.edit().apply {
                putString("USER_ID", userId)
            }.apply()
            
            Intent(context, LocationService::class.java).apply {
                action = LocationService.ACTION_START
                ContextCompat.startForegroundService(context, this)
            }
        }

        @JavascriptInterface
        fun stopTracking() {
            Intent(context, LocationService::class.java).apply {
                action = LocationService.ACTION_STOP
                context.startService(this)
            }
        }

        @JavascriptInterface
        fun onLoginSuccess(email: String, role: String) {
            val prefs = context.getSharedPreferences("AetheriaPrefs", Context.MODE_PRIVATE)
            prefs.edit().apply {
                putString("USER_EMAIL", email)
                putString("USER_ROLE", role)
                putBoolean("IS_LOGGED_IN", true)
            }.apply()
            
            // Note: We avoid starting the TrackingService directly from the background thread here 
            // as it can cause an IllegalStateException on Android 8+ (App is in background).
            // The web app will explicitly call startTracking() when needed via the UI.
        }

        @JavascriptInterface
        fun isDeveloperModeEnabled(): Boolean {
            return android.provider.Settings.Global.getInt(
                context.contentResolver,
                android.provider.Settings.Global.DEVELOPMENT_SETTINGS_ENABLED, 0
            ) != 0
        }

        @JavascriptInterface
        fun showNotification(title: String, body: String) {
            if (androidx.core.app.ActivityCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED || Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
                val builder = androidx.core.app.NotificationCompat.Builder(context, "location")
                    .setSmallIcon(R.drawable.ic_aetheria)
                    .setContentTitle(title)
                    .setContentText(body)
                    .setPriority(androidx.core.app.NotificationCompat.PRIORITY_DEFAULT)
                    .setAutoCancel(true)

                with(androidx.core.app.NotificationManagerCompat.from(context)) {
                    notify(System.currentTimeMillis().toInt(), builder.build())
                }
            }
        }

        @JavascriptInterface
        fun scheduleShiftNotification(id: Int, title: String, message: String, hour: Int, minute: Int) {
            val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as android.app.AlarmManager
            val calendar = java.util.Calendar.getInstance().apply {
                timeInMillis = System.currentTimeMillis()
                set(java.util.Calendar.HOUR_OF_DAY, hour)
                set(java.util.Calendar.MINUTE, minute)
                set(java.util.Calendar.SECOND, 0)
                if (timeInMillis <= System.currentTimeMillis()) {
                    add(java.util.Calendar.DAY_OF_YEAR, 1)
                }
            }
            
            val newIntent = Intent(context, com.example.aetheriaattendance.receivers.AlarmReceiver::class.java).apply {
                putExtra("id", id)
                putExtra("title", title)
                putExtra("message", message)
                putExtra("hour", hour)
                putExtra("minute", minute)
            }
            
            val pendingIntent = android.app.PendingIntent.getBroadcast(
                context,
                id,
                newIntent,
                android.app.PendingIntent.FLAG_UPDATE_CURRENT or android.app.PendingIntent.FLAG_IMMUTABLE
            )
            
            try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    alarmManager.setExactAndAllowWhileIdle(android.app.AlarmManager.RTC_WAKEUP, calendar.timeInMillis, pendingIntent)
                } else {
                    alarmManager.setExact(android.app.AlarmManager.RTC_WAKEUP, calendar.timeInMillis, pendingIntent)
                }
            } catch (e: SecurityException) {
                e.printStackTrace()
            }
            
            // Save to SharedPreferences for BootReceiver
            val prefs = context.getSharedPreferences("AetheriaPrefs", Context.MODE_PRIVATE)
            val alarmsJsonStr = prefs.getString("scheduled_alarms", "[]") ?: "[]"
            try {
                val jsonArray = org.json.JSONArray(alarmsJsonStr)
                // Check if id already exists
                var foundIndex = -1
                for (i in 0 until jsonArray.length()) {
                    if (jsonArray.getJSONObject(i).getInt("id") == id) {
                        foundIndex = i
                        break
                    }
                }
                val newAlarmObj = org.json.JSONObject().apply {
                    put("id", id)
                    put("title", title)
                    put("message", message)
                    put("hour", hour)
                    put("minute", minute)
                }
                if (foundIndex != -1) {
                    jsonArray.put(foundIndex, newAlarmObj)
                } else {
                    jsonArray.put(newAlarmObj)
                }
                prefs.edit().putString("scheduled_alarms", jsonArray.toString()).apply()
            } catch (e: Exception) {
                e.printStackTrace()
            }
        }
    }
}

@SuppressLint("SetJavaScriptEnabled")
@Composable
fun AppScreen(activity: MainActivity) {
    val prefs = activity.getSharedPreferences("AetheriaPrefs", Context.MODE_PRIVATE)
    var workspaceId by remember { mutableStateOf(prefs.getString("WORKSPACE_ID", "") ?: "") }
    var isWorkspaceSet by remember { mutableStateOf(workspaceId.isNotBlank()) }

    if (!isWorkspaceSet) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(16.dp),
            verticalArrangement = Arrangement.Center,
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            androidx.compose.foundation.Image(
                painter = androidx.compose.ui.res.painterResource(id = com.example.aetheriaattendance.R.drawable.ic_aetheria),
                contentDescription = "Company Logo",
                modifier = Modifier.size(120.dp)
            )
            Spacer(modifier = Modifier.height(24.dp))
            Text("Welcome to Aetheria", style = MaterialTheme.typography.headlineMedium)
            Spacer(modifier = Modifier.height(16.dp))
            OutlinedTextField(
                value = workspaceId,
                onValueChange = { workspaceId = it },
                label = { Text("Company Workspace ID") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )
            Spacer(modifier = Modifier.height(16.dp))
            Button(
                onClick = {
                    if (workspaceId.isNotBlank()) {
                        prefs.edit().putString("WORKSPACE_ID", workspaceId.trim()).apply()
                        isWorkspaceSet = true
                    }
                },
                modifier = Modifier.fillMaxWidth()
            ) {
                Text("Continue")
            }
        }
    } else {
        AndroidView(
            modifier = Modifier.fillMaxSize(),
            factory = { context ->
                WebView(context).apply {
                    settings.javaScriptEnabled = true
                    settings.domStorageEnabled = true
                    settings.databaseEnabled = true
                    settings.mediaPlaybackRequiresUserGesture = false
                    webViewClient = object : WebViewClient() {
                        override fun onPageFinished(view: WebView?, url: String?) {
                            super.onPageFinished(view, url)
                            view?.evaluateJavascript("""
                                window.Notification = function(title, options) {
                                    window.AndroidApp.showNotification(title, options ? options.body : '');
                                };
                                window.Notification.requestPermission = function() {
                                    return Promise.resolve('granted');
                                };
                                window.Notification.permission = 'granted';
                            """.trimIndent(), null)
                        }

                        @android.annotation.SuppressLint("WebViewClientOnReceivedSslError")
                        override fun onReceivedSslError(view: WebView?, handler: android.webkit.SslErrorHandler?, error: android.net.http.SslError?) {
                            handler?.proceed() // Ignore SSL errors for local development/Cloudflare quirks
                            android.widget.Toast.makeText(context, "SSL Warning Ignored", android.widget.Toast.LENGTH_SHORT).show()
                        }

                        override fun onReceivedHttpError(view: WebView?, request: android.webkit.WebResourceRequest?, errorResponse: android.webkit.WebResourceResponse?) {
                            super.onReceivedHttpError(view, request, errorResponse)
                            if (request?.isForMainFrame == true) {
                                android.widget.Toast.makeText(context, "HTTP Error: ${errorResponse?.statusCode}", android.widget.Toast.LENGTH_LONG).show()
                            }
                        }

                        override fun onReceivedError(
                            view: WebView?,
                            request: android.webkit.WebResourceRequest?,
                            error: android.webkit.WebResourceError?
                        ) {
                            super.onReceivedError(view, request, error)
                            if (request?.isForMainFrame == true) {
                                android.widget.Toast.makeText(
                                    context,
                                    "Error loading: ${error?.description}",
                                    android.widget.Toast.LENGTH_LONG
                                ).show()
                            }
                        }
                    }
                    webChromeClient = object : WebChromeClient() {
                        override fun onConsoleMessage(consoleMessage: android.webkit.ConsoleMessage?): Boolean {
                            if ((consoleMessage?.messageLevel() == android.webkit.ConsoleMessage.MessageLevel.ERROR || 
                                 consoleMessage?.messageLevel() == android.webkit.ConsoleMessage.MessageLevel.WARNING) && 
                                 consoleMessage.message()?.contains("favicon") == false) {
                                android.util.Log.e("WebViewError", "${consoleMessage.message()} -- From line ${consoleMessage.lineNumber()} of ${consoleMessage.sourceId()}")
                                android.widget.Toast.makeText(context, "JS Error: ${consoleMessage.message()}", android.widget.Toast.LENGTH_LONG).show()
                            }
                            return super.onConsoleMessage(consoleMessage)
                        }

                        override fun onJsAlert(view: WebView?, url: String?, message: String?, result: android.webkit.JsResult?): Boolean {
                            android.widget.Toast.makeText(context, "Alert: $message", android.widget.Toast.LENGTH_LONG).show()
                            result?.confirm()
                            return true
                        }

                        override fun onPermissionRequest(request: PermissionRequest?) {
                            // Automatically grant camera and mic permissions requested by the web app
                            request?.grant(request.resources)
                        }

                        override fun onGeolocationPermissionsShowPrompt(
                            origin: String?,
                            callback: android.webkit.GeolocationPermissions.Callback?
                        ) {
                            callback?.invoke(origin, true, false)
                        }
                    }
                    addJavascriptInterface(activity.WebAppInterface(context), "AndroidApp")
                    
                    // Cache and storage are preserved to keep user logged in.
                    // (White screen issues are now handled by OfflineFallback in React)
                    
                    loadUrl("https://$workspaceId.aetheriatechnologies.com?v=${System.currentTimeMillis()}")
                }
            }
        )
    }
}
