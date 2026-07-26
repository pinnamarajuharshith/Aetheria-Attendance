import sqlite3
import os

appdata = os.environ.get('APPDATA')
db_path = os.path.join(appdata, 'Aetheria', 'aetheria.db')

conn = sqlite3.connect(db_path)
cursor = conn.cursor()

cursor.execute("SELECT key, value FROM system_settings WHERE key IN ('company_logo', 'company_name')")
for row in cursor.fetchall():
    key = row[0]
    val = row[1]
    print(f"Key: {key}, Value Length: {len(val) if val else 0}")
    if key == 'company_name':
        print(f"Name: {val}")
