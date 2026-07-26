const { Client } = require('pg');

async function updateEmailsAndAdmin() {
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

    // 1. Update emails to @sagittalinfra.com, excluding specific ones
    const updateResult = await client.query(`
      UPDATE public.profiles
      SET email = split_part(email, '@', 1) || '@sagittalinfra.com'
      WHERE split_part(email, '@', 1) NOT IN ('test1', 'kishore', 'sarin', 'rama', 'admin')
    `);
    console.log(`✅ Updated ${updateResult.rowCount} emails to @sagittalinfra.com`);

    // 2. Create the new Sagittal admin
    // Check if it already exists
    const adminCheck = await client.query(`SELECT id FROM public.profiles WHERE email = 'admin@sagittalinfra.com'`);
    if (adminCheck.rows.length === 0) {
      await client.query(`
        INSERT INTO public.profiles (id, name, email, role, department, designation)
        VALUES (gen_random_uuid(), 'Sagittal Admin', 'admin@sagittalinfra.com', 'admin', 'Management', 'Administrator')
      `);
      console.log('✅ Created new super admin: admin@sagittalinfra.com');
    } else {
      console.log('ℹ️ admin@sagittalinfra.com already exists.');
    }

  } catch (err) {
    console.error('❌ Error:', err);
  } finally {
    await client.end();
  }
}

updateEmailsAndAdmin();
