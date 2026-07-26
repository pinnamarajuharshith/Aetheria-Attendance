const { Pool } = require('pg');
const fs = require('fs');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'postgres',
  password: 'harshith',
  port: 5432,
});

async function dumpData() {
  console.log("Starting data extraction...");
  let sqlDump = `-- Aetheria Data Dump\n-- Generated on ${new Date().toISOString()}\n\n`;

  try {
    const res = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_type = 'BASE TABLE'
    `);

    const tables = res.rows.map(row => row.table_name);

    for (const table of tables) {
      console.log(`Dumping table: ${table}`);
      const dataRes = await pool.query(`SELECT * FROM "${table}"`);
      if (dataRes.rows.length === 0) continue;

      sqlDump += `\n-- Data for Name: ${table};\n`;

      for (const row of dataRes.rows) {
        const columns = Object.keys(row).map(c => `"${c}"`).join(', ');
        const values = Object.values(row).map(val => {
          if (val === null || val === undefined) return 'NULL';
          if (typeof val === 'number') return val;
          if (typeof val === 'boolean') return val;
          if (val instanceof Date) return `'${val.toISOString()}'`;
          if (typeof val === 'object') return `'${JSON.stringify(val).replace(/'/g, "''")}'`;
          return `'${String(val).replace(/'/g, "''")}'`;
        }).join(', ');

        sqlDump += `INSERT INTO "${table}" (${columns}) VALUES (${values});\n`;
      }
    }

    fs.writeFileSync('C:/Users/DELL/Desktop/my_server/data_dump.sql', sqlDump);
    console.log("Successfully extracted all data to my_server/data_dump.sql");
  } catch (e) {
    console.error("Error dumping data:", e);
  } finally {
    pool.end();
  }
}

dumpData();
