const { Client } = require('pg');

async function testConnection() {
  const client = new Client({
    user: 'postgres',
    host: 'localhost',
    database: 'postgres',
    password: 'harshith',
    port: 5432,
  });

  try {
    await client.connect();
    console.log('✅ Successfully connected to PostgreSQL!');
    
    const res = await client.query('SELECT current_user, current_database()');
    console.log('Connected as:', res.rows[0].current_user);
    console.log('Database:', res.rows[0].current_database);

  } catch (err) {
    console.error('❌ Connection error:', err.message);
  } finally {
    await client.end();
  }
}

testConnection();
