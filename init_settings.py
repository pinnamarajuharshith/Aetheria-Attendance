import sqlite3
import os

db_path = os.path.join(os.environ.get('APPDATA', ''), 'Aetheria', 'aetheria.db')
conn = sqlite3.connect(db_path)
cursor = conn.cursor()
cursor.execute('CREATE TABLE IF NOT EXISTS system_settings (id INTEGER PRIMARY KEY AUTOINCREMENT, key TEXT UNIQUE, value TEXT, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP)')
# Initialize maintenance mode setting
cursor.execute("INSERT OR IGNORE INTO system_settings (key, value) VALUES ('maintenance_mode', 'false')")
cursor.execute("INSERT OR IGNORE INTO system_settings (key, value) VALUES ('allow_registrations', 'true')")
cursor.execute("INSERT OR IGNORE INTO system_settings (key, value) VALUES ('2fa_enabled', 'false')")
conn.commit()
conn.close()
print('Table created and initialized.')
