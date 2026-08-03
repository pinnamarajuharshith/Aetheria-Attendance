package com.example.aetheriaattendance.location

import android.app.NotificationManager
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.IBinder
import androidx.core.app.NotificationCompat
import com.example.aetheriaattendance.R
import com.google.android.gms.location.LocationServices
import com.google.android.gms.location.Priority
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.launch
import kotlinx.coroutines.isActive
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.launchIn
import kotlinx.coroutines.flow.onEach
import android.location.Location
import android.util.Log
import com.google.android.gms.location.LocationCallback
import com.google.android.gms.location.LocationRequest
import com.google.android.gms.location.LocationResult
import android.content.BroadcastReceiver
import android.content.IntentFilter
import android.location.LocationManager
import androidx.work.Constraints
import androidx.work.NetworkType
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.ExistingWorkPolicy
import com.example.aetheriaattendance.data.LocationLogDBHelper
import com.example.aetheriaattendance.workers.SyncWorker

class LocationService : Service() {

    private val serviceScope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private lateinit var locationClient: com.google.android.gms.location.FusedLocationProviderClient
    private lateinit var dbHelper: LocationLogDBHelper

    private val gpsReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context, intent: Intent?) {
            if (intent?.action == LocationManager.PROVIDERS_CHANGED_ACTION) {
                val locationManager = context.getSystemService(Context.LOCATION_SERVICE) as LocationManager
                if (!locationManager.isProviderEnabled(LocationManager.GPS_PROVIDER)) {
                    // Local alert
                    val builder = NotificationCompat.Builder(context, "location")
                        .setSmallIcon(R.drawable.ic_aetheria)
                        .setContentTitle("GPS Disabled!")
                        .setContentText("Please turn on your Location to continue tracking your shift!")
                        .setPriority(NotificationCompat.PRIORITY_HIGH)
                        .setAutoCancel(true)
                    
                    val notificationManager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
                    notificationManager.notify(5, builder.build())
                    
                    // Admin alert
                    sendAIAlert("User has turned off their device GPS mid-shift!")
                }
            }
        }
    }

    override fun onBind(p0: Intent?): IBinder? {
        return null
    }

    override fun onCreate() {
        super.onCreate()
        locationClient = LocationServices.getFusedLocationProviderClient(applicationContext)
        dbHelper = LocationLogDBHelper(applicationContext)
        registerReceiver(gpsReceiver, IntentFilter(LocationManager.PROVIDERS_CHANGED_ACTION))
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_START -> start()
            ACTION_STOP -> stop()
        }
        return super.onStartCommand(intent, flags, startId)
    }

    private fun start() {
        val notification = NotificationCompat.Builder(this, "location")
            .setContentTitle("Tracking location...")
            .setContentText("Location tracking is active")
            .setSmallIcon(R.drawable.ic_aetheria)
            .setOngoing(true)

        val notificationManager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

        val request = LocationRequest.Builder(Priority.PRIORITY_HIGH_ACCURACY, 10000L)
            .setMinUpdateIntervalMillis(5000L)
            .build()

        try {
            locationClient.requestLocationUpdates(request, locationCallback, null)
        } catch (e: SecurityException) {
            Log.e("LocationService", "Missing permissions: ${e.message}")
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            startForeground(1, notification.build(), ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION)
        } else {
            startForeground(1, notification.build())
        }

        serviceScope.launch {
            kotlinx.coroutines.delay(15000L)
            while (isActive) {
                pollForNotifications()
                kotlinx.coroutines.delay(60000L) // 1 minute interval
            }
        }
    }

    private val locationCallback = object : LocationCallback() {
        override fun onLocationResult(result: LocationResult) {
            super.onLocationResult(result)
            result.locations.lastOrNull()?.let { location ->
                Log.d("LocationService", "New location: ${location.latitude}, ${location.longitude}")
                
                // Get the current user ID to send with the alert
                val prefs = getSharedPreferences("AetheriaPrefs", Context.MODE_PRIVATE)
                val currentUserId = prefs.getString("USER_EMAIL", "Unknown")
                
                // Save to local SQLite database
                dbHelper.insertLocation(location.latitude, location.longitude, System.currentTimeMillis(), location.isFromMockProvider)
                
                // Enqueue WorkManager sync
                val constraints = Constraints.Builder()
                    .setRequiredNetworkType(NetworkType.CONNECTED)
                    .build()
                val syncRequest = OneTimeWorkRequestBuilder<SyncWorker>()
                    .setConstraints(constraints)
                    .build()
                WorkManager.getInstance(applicationContext)
                    .enqueueUniqueWork("LocationSync", ExistingWorkPolicy.REPLACE, syncRequest)
                
                if (location.isFromMockProvider) {
                    val mockNotif = NotificationCompat.Builder(this@LocationService, "location")
                        .setContentTitle("Warning: Mock Location Detected")
                        .setContentText("Fake GPS usage is reported to HR.")
                        .setSmallIcon(R.drawable.ic_aetheria)
                        .setPriority(NotificationCompat.PRIORITY_HIGH)
                        .setAutoCancel(true)
                    
                    val notificationManager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
                    notificationManager.notify(3, mockNotif.build())
                    
                    sendAIAlert("Employee $currentUserId is using a Mock GPS Location app to spoof their coordinates!")
                }
            }
        }
    }

    private fun stop() {
        locationClient.removeLocationUpdates(locationCallback)
        stopForeground(STOP_FOREGROUND_REMOVE)
        stopSelf()
    }

    override fun onDestroy() {
        super.onDestroy()
        serviceScope.cancel()
        try {
            unregisterReceiver(gpsReceiver)
        } catch (e: IllegalArgumentException) {
            // Receiver not registered
        }
    }

    private fun sendAIAlert(message: String) {
        Thread {
            try {
                val prefs = getSharedPreferences("AetheriaPrefs", Context.MODE_PRIVATE)
                val workspaceId = prefs.getString("WORKSPACE_ID", "default")
                val currentUserId = prefs.getString("USER_EMAIL", "Unknown")
                
                val url = java.net.URL("https://$workspaceId.aetheriatechnologies.com/api/attendance/alert")
                val conn = url.openConnection() as java.net.HttpURLConnection
                conn.requestMethod = "POST"
                conn.setRequestProperty("Content-Type", "application/json")
                conn.doOutput = true
                
                val json = """{"email": "$currentUserId", "name": "$currentUserId", "reason": "$message"}"""
                conn.outputStream.use { os ->
                    val input = json.toByteArray(Charsets.UTF_8)
                    os.write(input, 0, input.size)
                }
                
                val responseCode = conn.responseCode
                Log.d("LocationService", "Alert sent with response: $responseCode")
            } catch (e: Exception) {
                e.printStackTrace()
            }
        }.start()
    }

    private fun pollForNotifications() {
        val prefs = getSharedPreferences("AetheriaPrefs", Context.MODE_PRIVATE)
        val workspaceId = prefs.getString("WORKSPACE_ID", "")
        // Based on WebAppInterface, user ID might be USER_ID or USER_EMAIL
        val userId = prefs.getString("USER_ID", "")
        
        if (workspaceId.isNullOrEmpty() || userId.isNullOrEmpty()) return
        
        try {
            val url = java.net.URL("https://$workspaceId.aetheriatechnologies.com/api/notifications/pending/$userId")
            val conn = url.openConnection() as java.net.HttpURLConnection
            conn.requestMethod = "GET"
            
            if (conn.responseCode == 200) {
                val responseStr = conn.inputStream.bufferedReader().use { it.readText() }
                val jsonObject = org.json.JSONObject(responseStr)
                val id = jsonObject.getInt("id")
                val title = jsonObject.getString("title")
                val message = jsonObject.getString("message")
                
                val builder = NotificationCompat.Builder(this@LocationService, "location")
                    .setSmallIcon(R.drawable.ic_aetheria)
                    .setContentTitle(title)
                    .setContentText(message)
                    .setPriority(NotificationCompat.PRIORITY_HIGH)
                    .setAutoCancel(true)

                try {
                    val notificationManager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
                    notificationManager.notify(id, builder.build())
                    
                    val ackUrl = java.net.URL("https://$workspaceId.aetheriatechnologies.com/api/notifications/mark-read/$id")
                    val ackConn = ackUrl.openConnection() as java.net.HttpURLConnection
                    ackConn.requestMethod = "POST"
                    ackConn.responseCode
                } catch (e: SecurityException) {
                }
            }
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }


    companion object {
        const val ACTION_START = "ACTION_START"
        const val ACTION_STOP = "ACTION_STOP"
    }
}
