const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database(':memory:');

db.serialize(() => {
    db.run("CREATE TABLE test (is_read BOOLEAN)");
    db.run("INSERT INTO test (is_read) VALUES (false)", (err) => {
        if (err) console.error("INSERT ERROR:", err.message);
        else console.log("INSERT false SUCCESS");
    });
    db.run("INSERT INTO test (is_read) VALUES (0)", (err) => {
        if (err) console.error("INSERT ERROR 2:", err.message);
        else console.log("INSERT 0 SUCCESS");
    });
    db.all("SELECT * FROM test WHERE is_read = false", (err, rows) => {
        if (err) console.error("SELECT ERROR:", err.message);
        else console.log("SELECT false ROWS:", rows);
    });
});
