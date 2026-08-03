package com.example.aetheriaattendance.data

import android.content.ContentValues
import android.content.Context
import android.database.sqlite.SQLiteDatabase
import android.database.sqlite.SQLiteOpenHelper

class LocationLogDBHelper(context: Context) : SQLiteOpenHelper(context, DATABASE_NAME, null, DATABASE_VERSION) {

    companion object {
        const val DATABASE_VERSION = 1
        const val DATABASE_NAME = "LocationLog.db"

        const val TABLE_NAME = "location_logs"
        const val COLUMN_ID = "id"
        const val COLUMN_LAT = "latitude"
        const val COLUMN_LNG = "longitude"
        const val COLUMN_TIMESTAMP = "timestamp"
        const val COLUMN_MOCK = "is_mock"
        const val COLUMN_SYNCED = "synced"
    }

    override fun onCreate(db: SQLiteDatabase) {
        val createTableQuery = """
            CREATE TABLE $TABLE_NAME (
                $COLUMN_ID INTEGER PRIMARY KEY AUTOINCREMENT,
                $COLUMN_LAT REAL,
                $COLUMN_LNG REAL,
                $COLUMN_TIMESTAMP INTEGER,
                $COLUMN_MOCK INTEGER,
                $COLUMN_SYNCED INTEGER
            )
        """.trimIndent()
        db.execSQL(createTableQuery)
    }

    override fun onUpgrade(db: SQLiteDatabase, oldVersion: Int, newVersion: Int) {
        db.execSQL("DROP TABLE IF EXISTS $TABLE_NAME")
        onCreate(db)
    }

    fun insertLocation(lat: Double, lng: Double, timestamp: Long, isMock: Boolean) {
        val db = this.writableDatabase
        val values = ContentValues().apply {
            put(COLUMN_LAT, lat)
            put(COLUMN_LNG, lng)
            put(COLUMN_TIMESTAMP, timestamp)
            put(COLUMN_MOCK, if (isMock) 1 else 0)
            put(COLUMN_SYNCED, 0)
        }
        db.insert(TABLE_NAME, null, values)
        db.close()
    }

    fun getUnsyncedLocations(): List<LocationLog> {
        val list = mutableListOf<LocationLog>()
        val db = this.readableDatabase
        val cursor = db.rawQuery("SELECT * FROM $TABLE_NAME WHERE $COLUMN_SYNCED = 0", null)

        if (cursor.moveToFirst()) {
            do {
                val id = cursor.getInt(cursor.getColumnIndexOrThrow(COLUMN_ID))
                val lat = cursor.getDouble(cursor.getColumnIndexOrThrow(COLUMN_LAT))
                val lng = cursor.getDouble(cursor.getColumnIndexOrThrow(COLUMN_LNG))
                val timestamp = cursor.getLong(cursor.getColumnIndexOrThrow(COLUMN_TIMESTAMP))
                val isMock = cursor.getInt(cursor.getColumnIndexOrThrow(COLUMN_MOCK)) == 1
                list.add(LocationLog(id, lat, lng, timestamp, isMock))
            } while (cursor.moveToNext())
        }
        cursor.close()
        db.close()
        return list
    }

    fun deleteSyncedLocations(ids: List<Int>) {
        if (ids.isEmpty()) return
        val db = this.writableDatabase
        val args = ids.joinToString(",") { "?" }
        db.delete(TABLE_NAME, "$COLUMN_ID IN ($args)", ids.map { it.toString() }.toTypedArray())
        db.close()
    }
}

data class LocationLog(
    val id: Int,
    val lat: Double,
    val lng: Double,
    val timestamp: Long,
    val isMock: Boolean
)
