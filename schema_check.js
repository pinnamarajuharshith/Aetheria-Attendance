import sqlite3 from 'sqlite3';
const db = new sqlite3.Database(process.env.APPDATA + '/Aetheria/aetheria.db');

const tables = ['teams', 'tasks', 'leaves', 'integrations', 'claims', 'tickets'];

tables.forEach(table => {
    db.all(`PRAGMA table_info(${table});`, (err, rows) => {
        console.log(`\nSchema for ${table}:`);
        console.log(JSON.stringify(rows, null, 2));
    });
});
