package com.example.aetheriaattendance.location

import android.app.NotificationManager
import android.app.Service
import android.content.Context
import android.content.Intent
import android.os.IBinder
import android.util.Log
import androidx.core.app.NotificationCompat
import com.example.aetheriaattendance.R
import com.google.android.gms.location.LocationServices
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.launchIn
import kotlinx.coroutines.flow.onEach
import java.net.HttpURLConnection
import java.net.URL
import org.json.JSONObject
import org.json.JSONArray

class LocationService: Service() {

    private val serviceScope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private lateinit var locationClient: LocationClient
    private var isAlertFired = false
    private var lastPollTime: Long = System.currentTimeMillis() - 60000

    override fun onBind(p0: Intent?): IBinder? {
        return null
    }

    override fun onCreate() {
        super.onCreate()
        locationClient = DefaultLocationClient(
            applicationContext,
            LocationServices.getFusedLocationProviderClient(applicationContext)
        )
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when(intent?.action) {
            ACTION_START -> start()
            ACTION_STOP -> stop()
        }
        return super.onStartCommand(intent, flags, startId)
    }

    private fun getDistanceInMeters(lat1: Double, lon1: Double, lat2: Double, lon2: Double): Double {
        val R = 6371000 // Radius of the earth in m
        val dLat = Math.toRadians(lat2 - lat1)
        val dLon = Math.toRadians(lon2 - lon1)
        val a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2)) *
                Math.sin(dLon / 2) * Math.sin(dLon / 2)
        val c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
        return R * c
    }

    private fun pushLocation(userId: String, workspace: String, lat: Double, lng: Double, accuracy: Float) {
        try {
            // Determine host - fallback to local dev if workspace is empty
            val host = if (workspace.isNotEmpty()) "https://$workspace.aetheriatechnologies.com" else "http://10.0.2.2:3000"
            val url = URL("$host/api/location/update")
            val conn = url.openConnection() as HttpURLConnection
            conn.requestMethod = "POST"
            conn.setRequestProperty("Content-Type", "application/json; utf-8")
            conn.setRequestProperty("Accept", "application/json")
            conn.doOutput = true

            val jsonInputString = JSONObject().apply {
                put("user_id", userId)
                put("latitude", lat)
                put("longitude", lng)
                put("accuracy", accuracy)
            }.toString()

            conn.outputStream.use { os ->
                val input = jsonInputString.toByteArray(Charsets.UTF_8)
                os.write(input, 0, input.size)
            }
            conn.responseCode // execute
        } catch (e: Exception) {
            Log.e("LocationService", "Failed to push location: ${e.message}")
        }
    }

    private fun pollNotifications(userId: String, workspace: String) {
        try {
            val host = if (workspace.isNotEmpty()) "https://$workspace.aetheriatechnologies.com" else "http://10.0.2.2:3000"
            val url = URL("$host/api/notifications/poll?user_id=$userId&since=$lastPollTime")
            lastPollTime = System.currentTimeMillis()
            
            val conn = url.openConnection() as HttpURLConnection
            conn.requestMethod = "GET"
            conn.setRequestProperty("Accept", "application/json")
            
            if (conn.responseCode == 200) {
                val responseString = conn.inputStream.bufferedReader().use { it.readText() }
                val jsonResponse = JSONObject(responseString)
                if (jsonResponse.has("notifications")) {
                    val notifications = jsonResponse.getJSONArray("notifications")
                    for (i in 0 until notifications.length()) {
                        val notif = notifications.getJSONObject(i)
                        val title = notif.optString("title", "Aetheria Alert")
                        val message = notif.optString("message", "")
                        
                        val notificationManager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
                        val notification = NotificationCompat.Builder(this@LocationService, "location")
                            .setContentTitle(title)
                            .setContentText(message)
                            .setSmallIcon(R.mipmap.ic_launcher)
                            .setAutoCancel(true)
                            .build()
                            
                        notificationManager.notify((System.currentTimeMillis() % 10000).toInt(), notification)
                    }
                }
            }
        } catch (e: Exception) {
            Log.e("LocationService", "Failed to poll notifications: ${e.message}")
        }
    }

    private fun start() {
        val notification = NotificationCompat.Builder(this, "location")
            .setContentTitle("Tracking location...")
            .setContentText("Location: fetching...")
            .setSmallIcon(R.mipmap.ic_launcher)
            .setOngoing(true)

        val notificationManager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

        locationClient
            .getLocationUpdates(5000L) // 5s interval for faster testing
            .catch { e -> e.printStackTrace() }
            .onEach { location ->
                val lat = location.latitude.toString().take(8)
                val long = location.longitude.toString().take(8)
                val updatedNotification = notification.setContentText(
                    "Location: ($lat, $long)"
                )
                notificationManager.notify(1, updatedNotification.build())

                val prefs = getSharedPreferences("AetheriaPrefs", Context.MODE_PRIVATE)
                val targetLat = prefs.getFloat("TARGET_LAT", 0f).toDouble()
                val targetLng = prefs.getFloat("TARGET_LNG", 0f).toDouble()
                val radius = prefs.getFloat("TARGET_RADIUS", 0f).toDouble()
                val userId = prefs.getString("USER_ID", "") ?: ""
                val workspace = prefs.getString("WORKSPACE_ID", "") ?: ""

                if (userId.isNotEmpty()) {
                    pushLocation(userId, workspace, location.latitude, location.longitude, location.accuracy)
                    pollNotifications(userId, workspace)
                }

                if (targetLat != 0.0 && targetLng != 0.0) {
                    val distance = getDistanceInMeters(location.latitude, location.longitude, targetLat, targetLng)
                    if (distance > radius && !isAlertFired) {
                        isAlertFired = true
                    } else if (distance <= radius) {
                        isAlertFired = false
                    }
                }
            }
            .launchIn(serviceScope)

        if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.Q) {
            startForeground(1, notification.build(), android.content.pm.ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION)
        } else {
            startForeground(1, notification.build())
        }
    }

    private fun stop() {
        stopForeground(true)
        stopSelf()
    }

    override fun onDestroy() {
        super.onDestroy()
        serviceScope.cancel()
    }

    companion object {
        const val ACTION_START = "ACTION_START"
        const val ACTION_STOP = "ACTION_STOP"
    }
}
