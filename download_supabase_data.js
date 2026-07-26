import { createClient } from '@supabase/supabase-js';
import fs from 'fs/promises';
import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

// Load environment variables from .env
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
// Use service role key if available for full access, otherwise anon key
const supabaseKey = process.env.VITE_SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in .env");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// List of tables you want to backup
const tablesToDownload = [
  'profiles',
  'attendance',
  'announcements',
  'documents',
  'travel_claims',
  'workflows',
  'job_postings',
  'applicants',
  'calendar_events',
  'onboarding_tasks',
  'user_courses',
  'messages',
  'visitors',
  'helpdesk_tickets',
  'polls',
  'timesheets'
];

async function downloadData() {
  const dbFolder = path.join(__dirname, 'database');
  
  // Create database folder if it doesn't exist
  try {
    await fs.mkdir(dbFolder, { recursive: true });
    console.log(`Created directory: ${dbFolder}`);
  } catch (err) {
    console.error("Error creating database folder", err);
  }

  for (const table of tablesToDownload) {
    console.log(`Fetching data from table: ${table}...`);
    try {
      const { data, error } = await supabase.from(table).select('*');
      
      if (error) {
        console.error(`Error fetching table ${table}:`, error.message);
        continue;
      }
      
      const filePath = path.join(dbFolder, `${table}.json`);
      await fs.writeFile(filePath, JSON.stringify(data || [], null, 2));
      console.log(`Successfully saved ${data.length} records to ${table}.json`);
      
    } catch (err) {
      console.error(`Unexpected error with table ${table}:`, err);
    }
  }
  
  console.log("Download complete!");
}

downloadData();
