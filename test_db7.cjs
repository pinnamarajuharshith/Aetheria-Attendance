const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database(process.env.APPDATA + '/Aetheria/aetheria.db');

db.serialize(() => {
    // Keep only the row with the maximum rowid for each email (deletes older duplicates)
    db.run(`
        DELETE FROM profiles 
        WHERE rowid NOT IN (
            SELECT MAX(rowid) 
            FROM profiles 
            GROUP BY email
        )
    `, (err) => {
        if (err) console.error("Error deleting duplicates:", err);
        else console.log("Duplicates cleaned up successfully.");
    });
});
