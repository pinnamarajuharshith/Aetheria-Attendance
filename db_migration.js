import fs from 'fs';
import path from 'path';
import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const backupDir = 'C:/Users/DELL/Downloads/supabase_final_backup';
const sqliteDbPath = path.join(__dirname, '../digital twin/portal/prisma/dev.db');

const db = new sqlite3.Database(sqliteDbPath, (err) => {
  if (err) {
    console.error('Error opening dev.db SQLite database:', err.message);
    process.exit(1);
  }
});

function parseCSVLine(text) {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '"' && text[i+1] === '"') {
      current += '"'; i++;
    } else if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current);
  return result;
}

async function runMigration() {
  const files = fs.readdirSync(backupDir).filter(f => f.endsWith('.csv'));

  for (const file of files) {
    const tableName = file.replace('_backup.csv', '');
    const content = fs.readFileSync(path.join(backupDir, file), 'utf-8');
    const lines = content.split(/\r?\n/).filter(line => line.trim().length > 0);
    
    if (lines.length === 0) continue;
    
    const headers = parseCSVLine(lines[0]);
    if (headers.length === 0 || headers[0] === '') continue; // Skip empty tables
    
    console.log(`Migrating table: ${tableName} with ${lines.length - 1} rows...`);
    
    // Create Table
    const columns = headers.map(h => `"${h}" TEXT`).join(', ');
    const createSql = `CREATE TABLE IF NOT EXISTS "${tableName}" (${columns});`;
    
    await new Promise((resolve, reject) => {
      db.run(createSql, (err) => err ? reject(err) : resolve());
    });
    
    // Insert Data
    if (lines.length > 1) {
      // Clear table first to avoid duplicates
      await new Promise(r => db.run(`DELETE FROM "${tableName}"`, r));

      const insertSql = `INSERT INTO "${tableName}" (${headers.map(h=>`"${h}"`).join(', ')}) VALUES (${headers.map(()=>'?').join(', ')})`;
      
      const stmt = db.prepare(insertSql);
      for (let i = 1; i < lines.length; i++) {
        const values = parseCSVLine(lines[i]);
        if (values.length === headers.length) {
          stmt.run(values);
        }
      }
      stmt.finalize();
    }
    console.log(`Finished ${tableName}.`);
  }
  console.log('Migration Complete!');
  db.close();
}

runMigration().catch(console.error);
