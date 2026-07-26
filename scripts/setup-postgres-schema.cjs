const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

async function setupDatabase() {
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

    // 1. Create schemas and extensions
    console.log('📦 Setting up basic schemas...');
    await client.query(`
      CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
      CREATE SCHEMA IF NOT EXISTS auth;
      
      CREATE OR REPLACE FUNCTION auth.role() RETURNS text AS $$
      BEGIN
        RETURN 'authenticated';
      END;
      $$ LANGUAGE plpgsql;
      
      CREATE OR REPLACE FUNCTION auth.uid() RETURNS uuid AS $$
      BEGIN
        RETURN uuid_generate_v4();
      END;
      $$ LANGUAGE plpgsql;

      CREATE TABLE IF NOT EXISTS auth.users (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          email TEXT UNIQUE,
          encrypted_password TEXT,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);

    // 2. Create the core tables that were missing from the SQL files
    console.log('🔨 Creating core tables based on schema dump...');
    await client.query(`
      CREATE TABLE IF NOT EXISTS public.profiles (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          email TEXT NOT NULL,
          name TEXT NOT NULL,
          role TEXT,
          company TEXT,
          avatar TEXT,
          approval_status TEXT,
          phone TEXT,
          salary NUMERIC,
          team TEXT,
          emergency_access_expires_at TIMESTAMP WITH TIME ZONE,
          is_2fa_verified BOOLEAN,
          face_descriptor JSONB,
          office TEXT,
          shift_id UUID,
          created_at TIMESTAMP WITH TIME ZONE,
          office_location TEXT,
          first_name TEXT,
          last_name TEXT,
          department TEXT,
          phone_number TEXT,
          avatar_url TEXT,
          manager TEXT,
          designation TEXT,
          employee_id_no TEXT,
          branch TEXT,
          gender TEXT,
          dob DATE,
          blood_group TEXT,
          religion TEXT,
          father_name TEXT,
          mother_name TEXT,
          guardian_name TEXT,
          spouse_name TEXT,
          nominee_name TEXT,
          permanent_address TEXT,
          aadhaar_no TEXT,
          salary_held BOOLEAN,
          salary_held_reason TEXT,
          bank_account_no TEXT,
          ifsc_code TEXT,
          pan_card_no TEXT,
          education_qualification TEXT,
          driving_license TEXT,
          hire_type TEXT,
          work_experience TEXT,
          joining_date TEXT,
          contact_address TEXT
      );

      CREATE TABLE IF NOT EXISTS public.attendance_sessions (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          user_id TEXT NOT NULL,
          date DATE NOT NULL,
          check_in_time TEXT,
          check_out_time TEXT,
          check_in_location JSONB,
          status TEXT,
          mood_rating INTEGER,
          created_at TIMESTAMP WITH TIME ZONE,
          check_out_location JSONB,
          total_hours NUMERIC
      );
    `);

    // 3. Execute the rest of the setup files
    console.log('📜 Executing FINAL_SETUP.sql...');
    const sqlPath = path.join(__dirname, '..', 'FINAL_SETUP.sql');
    let sql = fs.readFileSync(sqlPath, 'utf8');
    
    // Some scripts use public.shifts, etc. Let's make sure shifts exists if we referenced it
    await client.query(`
      CREATE TABLE IF NOT EXISTS public.shifts (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          name TEXT NOT NULL,
          start_time TIME NOT NULL,
          end_time TIME NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE
      );
    `);

    await client.query(sql);
    console.log('✅ FINAL_SETUP.sql executed successfully!');

  } catch (err) {
    console.error('❌ Setup error:', err);
  } finally {
    await client.end();
  }
}

setupDatabase();
