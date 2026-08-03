package com.example.aetheriaattendance.workers

import android.content.Context
import androidx.work.CoroutineWorker
import androidx.work.WorkerParameters
import com.example.aetheriaattendance.data.LocationLogDBHelper
import org.json.JSONArray
import org.json.JSONObject

class SyncWorker(
    private val context: Context,
    params: WorkerParameters
) : CoroutineWorker(context, params) {

    override suspend fun doWork(): Result {
        val dbHelper = LocationLogDBHelper(context)
        val unsynced = dbHelper.getUnsyncedLocations()

        if (unsynced.isEmpty()) {
            return Result.success()
        }

        val prefs = context.getSharedPreferences("AetheriaPrefs", Context.MODE_PRIVATE)
        val workspaceId = prefs.getString("WORKSPACE_ID", "")
        val userId = prefs.getString("USER_EMAIL", "")

        if (workspaceId.isNullOrEmpty() || userId.isNullOrEmpty()) {
            return Result.failure()
        }

        return try {
            val url = java.net.URL("https://$workspaceId.aetheriatechnologies.com/api/attendance/sync-locations")
            val conn = url.openConnection() as java.net.HttpURLConnection
            conn.requestMethod = "POST"
            conn.setRequestProperty("Content-Type", "application/json")
            conn.doOutput = true

            val jsonArray = JSONArray()
            unsynced.forEach { log ->
                val jsonObj = JSONObject().apply {
                    put("id", log.id)
                    put("lat", log.lat)
                    put("lng", log.lng)
                    put("timestamp", log.timestamp)
                    put("isMock", log.isMock)
                    put("userId", userId)
                }
                jsonArray.put(jsonObj)
            }

            val payload = JSONObject().apply {
                put("locations", jsonArray)
            }.toString()

            conn.outputStream.use { os ->
                val input = payload.toByteArray(Charsets.UTF_8)
                os.write(input, 0, input.size)
            }

            if (conn.responseCode in 200..299) {
                // Delete synced items
                dbHelper.deleteSyncedLocations(unsynced.map { it.id })
                Result.success()
            } else {
                Result.retry()
            }
        } catch (e: Exception) {
            e.printStackTrace()
            Result.retry()
        }
    }
}
