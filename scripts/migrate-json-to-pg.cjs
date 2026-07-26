const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

async function migrate() {
  const client = new Client({
    user: 'postgres',
    host: 'localhost',
    database: 'postgres',
    password: 'harshith',
    port: 5432,
  });

  try {
    await client.connect();
    console.log('Connected to PostgreSQL for Data Migration');

    const tables = ['profiles', 'attendance_sessions', 'tasks', 'leaves', 'work_locations', 'roles', 'shifts', 'announcements'];
    const dbFolder = path.join(__dirname, '..', 'database');

    for (const table of tables) {
      const filePath = path.join(dbFolder, `${table}.json`);
      if (fs.existsSync(filePath)) {
        try {
          const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
          if (data && data.length > 0) {
            console.log(`Migrating ${data.length} records into public.${table}...`);
            
            // Delete existing records to avoid duplicates if re-run
            await client.query(`DELETE FROM public.${table}`);

            for (let record of data) {
              // Strip internal mongo fields if they snuck in
              delete record._id;
              
              const cols = Object.keys(record);
              const vals = Object.values(record);
              
              // Handle jsonb fields by stringifying objects/arrays
              const processedVals = vals.map(v => (typeof v === 'object' && v !== null) ? JSON.stringify(v) : v);
              
              const placeholders = cols.map((_, i) => `$${i + 1}`).join(', ');
              
              const sql = `INSERT INTO public.${table} ("${cols.join('", "')}") VALUES (${placeholders})`;
              try {
                await client.query(sql, processedVals);
              } catch (insertErr) {
                console.error(`Error inserting into ${table}:`, insertErr.message, sql, processedVals);
              }
            }
            console.log(`✅ Completed ${table}`);
          }
        } catch (err) {
          console.error(`Error migrating ${table}:`, err.message);
        }
      }
    }
  } catch (err) {
    console.error('Migration error:', err);
  } finally {
    await client.end();
  }
}

migrate();
