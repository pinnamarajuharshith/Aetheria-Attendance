import { NodeSSH } from 'node-ssh';
const ssh = new NodeSSH();
async function run() {
  await ssh.connect({host:'192.168.29.70',username:'harshithvarma',password:'harshith@2010'});
  
  const cmd = `sqlite3 /home/harshithvarma/.local/share/Aetheria/aetheria.db "
CREATE TABLE IF NOT EXISTS push_subscriptions(id TEXT PRIMARY KEY, user_id TEXT, endpoint TEXT, p256dh TEXT, auth TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
ALTER TABLE attendance_sessions ADD COLUMN name TEXT;
ALTER TABLE attendance_sessions ADD COLUMN location TEXT;
ALTER TABLE attendance_sessions ADD COLUMN lat NUMERIC;
ALTER TABLE attendance_sessions ADD COLUMN lng NUMERIC;
ALTER TABLE attendance_sessions ADD COLUMN is_half_day INTEGER;
ALTER TABLE attendance_sessions ADD COLUMN notes TEXT;
ALTER TABLE attendance_sessions ADD COLUMN break_start_time TEXT;
ALTER TABLE attendance_sessions ADD COLUMN break_end_time TEXT;
"`;
  
  const r2 = await ssh.execCommand(cmd);
  console.log('OUTPUT:', r2.stdout);
  if (r2.stderr) console.log('ERROR:', r2.stderr);
  
  ssh.dispose();
}
run();
