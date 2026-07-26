const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const appDataPath = process.env.APPDATA || (process.platform === 'darwin' ? process.env.HOME + '/Library/Preferences' : process.env.HOME + "/.local/share");
const activeDbPath = path.join(appDataPath, 'Aetheria', 'aetheria.db');
const templateDbPath = path.join(__dirname, 'template.db');

const sql = fs.readFileSync(path.join(__dirname, 'update_saas_schema.sql'), 'utf8');

function migrateDb(dbPath, name) {
    if (!fs.existsSync(dbPath)) {
        console.log(`[${name}] DB not found at ${dbPath}, skipping.`);
        return;
    }
    const db = new sqlite3.Database(dbPath);
    db.exec(sql, (err) => {
        if (err) {
            console.error(`[${name}] Error migrating ${dbPath}:`, err.message);
        } else {
            console.log(`[${name}] Successfully migrated ${dbPath}`);
        }
        db.close();
    });
}

migrateDb(activeDbPath, 'Active DB');
migrateDb(templateDbPath, 'Template DB');
