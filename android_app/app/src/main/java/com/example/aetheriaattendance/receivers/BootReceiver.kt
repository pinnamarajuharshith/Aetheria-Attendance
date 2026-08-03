package com.example.aetheriaattendance.receivers

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build
import org.json.JSONArray
import java.util.Calendar

class BootReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action == Intent.ACTION_BOOT_COMPLETED) {
            val prefs = context.getSharedPreferences("AetheriaPrefs", Context.MODE_PRIVATE)
            val alarmsJsonStr = prefs.getString("scheduled_alarms", "[]") ?: "[]"
            
            try {
                val jsonArray = JSONArray(alarmsJsonStr)
                val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
                
                for (i in 0 until jsonArray.length()) {
                    val alarmObj = jsonArray.getJSONObject(i)
                    val id = alarmObj.getInt("id")
                    val title = alarmObj.getString("title")
                    val message = alarmObj.getString("message")
                    val hour = alarmObj.getInt("hour")
                    val minute = alarmObj.getInt("minute")
                    
                    val calendar = Calendar.getInstance().apply {
                        timeInMillis = System.currentTimeMillis()
                        set(Calendar.HOUR_OF_DAY, hour)
                        set(Calendar.MINUTE, minute)
                        set(Calendar.SECOND, 0)
                        
                        // If time has already passed for today, schedule for tomorrow
                        if (timeInMillis <= System.currentTimeMillis()) {
                            add(Calendar.DAY_OF_YEAR, 1)
                        }
                    }
                    
                    val newIntent = Intent(context, AlarmReceiver::class.java).apply {
                        putExtra("id", id)
                        putExtra("title", title)
                        putExtra("message", message)
                        putExtra("hour", hour)
                        putExtra("minute", minute)
                    }
                    
                    val pendingIntent = PendingIntent.getBroadcast(
                        context,
                        id,
                        newIntent,
                        PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                    )
                    
                    try {
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                            alarmManager.setExactAndAllowWhileIdle(
                                AlarmManager.RTC_WAKEUP,
                                calendar.timeInMillis,
                                pendingIntent
                            )
                        } else {
                            alarmManager.setExact(
                                AlarmManager.RTC_WAKEUP,
                                calendar.timeInMillis,
                                pendingIntent
                            )
                        }
                    } catch (e: SecurityException) {
                        // SCHEDULE_EXACT_ALARM permission not granted
                    }
                }
            } catch (e: Exception) {
                e.printStackTrace()
            }
        }
    }
}
