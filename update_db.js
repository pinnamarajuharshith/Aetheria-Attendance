import sqlite3 from 'sqlite3';
const db = new sqlite3.Database(process.env.APPDATA + '/Aetheria/aetheria.db');

db.serialize(() => {
    // Make sure aetheriaadmin exists and is Master Admin
    db.run(`UPDATE profiles SET email = 'aetheriaadmin@aetheriatechnologies.com', role = 'Master Admin', name = 'Aetheria Admin' WHERE email LIKE 'admin@%' OR email LIKE 'superadmin@%' OR email LIKE 'masteradmin@%'`);
    
    // Set all test accounts company to 'Test Company'
    db.run(`UPDATE profiles SET company = 'Test Company'`);
    
    // Output the updated list to verify
    db.all("SELECT id, email, name, role, company FROM profiles", (err, rows) => {
        console.log("Updated Users:");
        console.log(JSON.stringify(rows, null, 2));
    });
});
