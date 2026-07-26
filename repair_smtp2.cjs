const fs = require('fs');
const file = 'server.js';
let content = fs.readFileSync(file, 'utf8');

const anchor = `if (typeof parsed[key] === 'string' && (parsed[key].startsWith('{') || parsed[key].startsWith('['))) {`;
const endAnchor = `import format from 'pg-format';`;

const startIndex = content.indexOf(anchor);
const endIndex = content.indexOf(endAnchor);

if (startIndex !== -1 && endIndex !== -1) {
    const replacement = `if (typeof parsed[key] === 'string' && (parsed[key].startsWith('{') || parsed[key].startsWith('['))) {
                 try { parsed[key] = JSON.parse(parsed[key]); } catch (e) {}
             }
          }
          return parsed;
        }) : [];
        
        resolve({ rows: parsedRows, rowCount: parsedRows.length });
      });
    });
  }
};

// Dynamic Mailer Service
async function sendEmail({ to, subject, text, html, attachments }) {
  try {
    const keys = ['smtp_provider', 'smtp_host', 'smtp_port', 'smtp_user', 'smtp_pass'];
    const { rows } = await pool.query(\`SELECT key, value FROM system_settings WHERE key IN (\${keys.map((_, i) => '\\$' + (i + 1)).join(',')})\`, keys);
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
    }

    const transporter = require('nodemailer').createTransport(transporterOptions);
    const info = await transporter.sendMail({
      from: \`"Aetheria Systems" <\${settings.smtp_user}>\`,
      to,
      subject,
      text,
      html,
      attachments
    });
    console.log(\`[SMTP] Email sent to \${to}: \${info.messageId}\`);
    return true;
  } catch (err) {
    console.error(\`[SMTP] Failed to send email to \${to}:\`, err.message);
    return false;
  }
}

\n`;
    
    content = content.substring(0, startIndex) + replacement + content.substring(endIndex);
    fs.writeFileSync(file, content);
    console.log('Successfully repaired server.js using string offsets.');
} else {
    console.log('Could not find anchors');
}
