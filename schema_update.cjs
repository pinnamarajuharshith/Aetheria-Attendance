const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database(process.env.APPDATA + '/Aetheria/aetheria.db');

db.serialize(() => {
    db.run('ALTER TABLE profiles ADD COLUMN weekly_offs TEXT DEFAULT \'["Sunday"]\';', err => {
        console.log(err ? err.message : 'Added weekly_offs to profiles');
    });
    db.run('ALTER TABLE attendance_sessions ADD COLUMN break_start_time TEXT;', err => {
        console.log(err ? err.message : 'Added break_start_time');
    });
    db.run('ALTER TABLE attendance_sessions ADD COLUMN break_end_time TEXT;', err => {
        console.log(err ? err.message : 'Added break_end_time');
    });
    db.run('ALTER TABLE attendance_sessions ADD COLUMN is_half_day INTEGER DEFAULT 0;', err => {
        console.log(err ? err.message : 'Added is_half_day');
    });
});
