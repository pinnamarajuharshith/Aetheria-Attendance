const fs = require('fs');
const file = 'server.js';
let content = fs.readFileSync(file, 'utf8');

// The fuzzy matcher deleted from try { to if (settings.smtp_provider === 'gmail').
// Let's find the broken sendEmail and rewrite it completely.

const brokenPart = // Dynamic Mailer Service
async function sendEmail({ to, subject, text, html, attachments }) {
      transporterOptions = { service: 'hotmail', auth: transporterOptions.auth };
    };

const newPart = // Dynamic Mailer Service
async function sendEmail({ to, subject, text, html, attachments }) {
  try {
    const keys = ['smtp_provider', 'smtp_host', 'smtp_port', 'smtp_user', 'smtp_pass'];
    const { rows } = await pool.query(\SELECT key, value FROM system_settings WHERE key IN (\)\, keys);
    const settings = { smtp_provider: 'local', smtp_host: '', smtp_port: '', smtp_user: '', smtp_pass: '' };
    rows.forEach(row => { settings[row.key] = row.value; });

    let transporterOptions = {
      host: settings.smtp_host,
      port: parseInt(settings.smtp_port) || 587,
      auth: {
        user: settings.smtp_user,
        pass: settings.smtp_pass
      },
      tls: {
        rejectUnauthorized: false
      }
    };

    if (settings.smtp_provider === 'gmail') {
      transporterOptions = { service: 'gmail', auth: transporterOptions.auth };
    } else if (settings.smtp_provider === 'microsoft') {
      transporterOptions = { service: 'hotmail', auth: transporterOptions.auth };
    };

if (content.includes(brokenPart)) {
    content = content.replace(brokenPart, newPart);
    fs.writeFileSync(file, content);
    console.log("Restored sendEmail successfully!");
} else {
    console.log("Could not find the exact broken part. Please check manually.");
}
