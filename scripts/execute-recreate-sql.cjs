const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

async function executeSql() {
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

    console.log('🗑️ Dropping public schema to cleanly recreate from new SQL file...');
    await client.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public;');

    console.log('📜 Executing supabase_tables_recreate.sql...');
    const sqlPath = path.join(__dirname, '..', 'supabase_tables_recreate.sql');
    let sql = fs.readFileSync(sqlPath, 'utf8');
    
    // Sometimes SQL scripts exported from Supabase use realtime schema or others
    await client.query('CREATE SCHEMA IF NOT EXISTS auth;');
    await client.query('CREATE SCHEMA IF NOT EXISTS storage;');
    await client.query('CREATE SCHEMA IF NOT EXISTS realtime;');
    await client.query('CREATE SCHEMA IF NOT EXISTS vault;');

    await client.query(sql);
    console.log('✅ supabase_tables_recreate.sql executed successfully!');

  } catch (err) {
    console.error('❌ SQL Execution error:', err);
  } finally {
    await client.end();
  }
}

executeSql();
