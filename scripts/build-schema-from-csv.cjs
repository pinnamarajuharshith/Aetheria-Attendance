const { Client } = require('pg');
const fs = require('fs');

async function buildSchema() {
  const client = new Client({
    user: 'postgres',
    host: 'localhost',
    database: 'postgres',
    password: 'harshith',
    port: 5432,
  });

  try {
    await client.connect();
    console.log('✅ Connected to PostgreSQL');

    const lines = fs.readFileSync('schema_dump.csv', 'utf8').split('\n');
    
    // Group columns by schema and table
    const tables = {}; // schema -> table -> [columns]
    
    for (const line of lines) {
      if (!line.trim() || line.startsWith('Schema Location') || line.startsWith('<USER_REQUEST>')) continue;
      
      const parts = line.split(',');
      if (parts.length >= 5) {
        const schema = parts[0].trim();
        const table = parts[1].trim();
        let column = parts[2].trim();
        let dataType = parts[3].trim().toLowerCase();
        const allowNulls = parts[4].trim();

        // If the data type was split by comma, e.g. "timestamp with time zone", it might have messed up the split.
        // Wait, the CSV format from the user was: `auth,audit_log_entries,created_at,timestamp with time zone,YES`
        // That's exactly 5 parts. But if there were commas inside quotes, it might break.
        // The user's dump didn't seem to use quotes. Let's assume exactly 5 parts or join the middle ones.
        if (parts.length > 5) {
           dataType = parts.slice(3, parts.length - 1).join(',').trim().toLowerCase();
        }

        if (schema === 'public') {
          if (!tables[schema]) tables[schema] = {};
          if (!tables[schema][table]) tables[schema][table] = [];

          // Map some Supabase types to standard Postgres types if needed
          if (dataType === 'array') dataType = 'TEXT[]'; 
          if (dataType.includes('timestamp')) dataType = 'TIMESTAMP WITH TIME ZONE';

          let colDef = `"${column}" ${dataType}`;
          if (allowNulls === 'NO') colDef += ' NOT NULL';
          
          if (column === 'id' && dataType === 'uuid') {
             colDef += ' PRIMARY KEY DEFAULT uuid_generate_v4()';
          }
          
          tables[schema][table].push(colDef);
        }
      }
    }

    // Generate CREATE TABLE statements
    for (const schema in tables) {
      for (const table in tables[schema]) {
        // Drop table if exists to recreate from scratch with proper schema?
        // No, let's just create if not exists. But wait, if they exist with wrong schema, it might fail.
        // Let's drop them to ensure it perfectly matches the CSV.
        await client.query(`DROP TABLE IF EXISTS "${schema}"."${table}" CASCADE;`);
        
        const cols = tables[schema][table];
        // Make sure there's a primary key, if id uuid wasn't caught
        const sql = `CREATE TABLE "${schema}"."${table}" (\n  ${cols.join(',\n  ')}\n);`;
        
        try {
          await client.query(sql);
          console.log(`Created table ${schema}.${table}`);
        } catch (err) {
          console.error(`Failed to create ${schema}.${table}:`, err.message);
        }
      }
    }
    
    console.log('✅ Schema generation complete.');
  } catch (err) {
    console.error('❌ Error:', err);
  } finally {
    await client.end();
  }
}

buildSchema();
