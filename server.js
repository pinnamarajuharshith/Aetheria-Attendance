import express from "express";
import cors from "cors";
import fs from "fs/promises";
import fsSync from "fs";
import https from "https";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";
import jwt from "jsonwebtoken";
import { migrateMissingTables } from "./schemaMigrator.js";
import { Server as SocketIOServer } from "socket.io";

export let io;

import crypto from "crypto";
import { Kafka } from "kafkajs";
import os from "os";
import multer from "multer";
import { createClient } from "@libsql/client";
import nodemailer from "nodemailer";
import webpush from "web-push";
import cron from "node-cron";
import bcrypt from "bcryptjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configure Web Push VAPID keys (In production, these should be environment variables)
const vapidKeys = {
  publicKey:
    "BEZZDyAx0028hnax8eDK97surwjMdSHfVneyBnCMf8peUeCHiNIZuKAO56sRxT59LaNobly_TN_nu3arFVzuKg0",
  privateKey: "XPgw2Tu_5XMbslf3bko1zLooNoeP73uDCPMjJpQCXP4",
};
webpush.setVapidDetails(
  "mailto:admin@aetheria.local",
  vapidKeys.publicKey,
  vapidKeys.privateKey,
);

const sendWebPush = async (subscription, payload) => {
  try {
    await webpush.sendNotification(subscription, payload);
  } catch (err) {
    if (err.statusCode === 410 || err.statusCode === 404 || (err.message && err.message.includes('p256dh'))) {
      console.warn('Subscription invalid or expired. Removing from database.', subscription.endpoint);
      await pool.query('DELETE FROM push_subscriptions WHERE endpoint = $1', [subscription.endpoint]);
    } else {
      console.error('Push failed:', err);
    }
  }
};

import canvas from "canvas";
import * as faceapi from "face-api.js";

const { Canvas, Image, ImageData } = canvas;
faceapi.env.monkeyPatch({ Canvas, Image, ImageData });

// Load Face API models asynchronously
async function loadFaceModels() {
  const modelsPath = path.join(__dirname, "public", "models");
  console.log(`Loading Face API models from ${modelsPath}...`);
  await faceapi.nets.tinyFaceDetector.loadFromDisk(modelsPath);
  await faceapi.nets.faceLandmark68TinyNet.loadFromDisk(modelsPath);
  await faceapi.nets.faceRecognitionNet.loadFromDisk(modelsPath);
  console.log("Face API models loaded successfully.");
}
loadFaceModels().catch(console.error);
import pkg from "node-machine-id";
const { machineIdSync } = pkg;

if (!process.env.VERCEL && process.env.AETHERIA_HANDSHAKE_KEY !== "SECRET_AETHERIA_TOKEN_99") {
  console.error(
    "FATAL ERROR: Unauthorized execution context. The backend must be started through the Aetheria Launcher.",
  );
  process.exit(1);
}

const LICENSE_KEY = process.env.AETHERIA_LICENSE_KEY;
const LICENSE_SERVER_URL = "https://aetheriatechnologies.com/api/verify";
let isLicenseValid = false;
let hardwareId = "UNKNOWN";

try {
  hardwareId = machineIdSync();
} catch (e) {
  console.warn("Could not fetch hardware ID. Fallback to generic ID.");
}

async function verifyCloudLicense(isBoot = false) {
  isLicenseValid = true;
  return;
}

// Check immediately on boot
verifyCloudLicense(true);

// ----------------------------------
// License System disabled for dev
isLicenseValid = true;
// ----------------------------------

// Check every 1 hour (60 * 60 * 1000 ms)
setInterval(() => verifyCloudLicense(false), 60 * 60 * 1000);
// ----------------------------------

const app = express();
app.use((req, res, next) => {
  if (!isLicenseValid && req.path.startsWith("/api/")) {
    return res
      .status(402)
      .json({
        error: "Payment Required: Appliance License is invalid or expired.",
      });
  }
  next();
});

const uploadsDir = process.env.VERCEL
  ? path.join(os.tmpdir(), "uploads")
  : path.join(__dirname, "uploads");

app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use("/uploads", express.static(uploadsDir));

if (!fsSync.existsSync(uploadsDir)) {
  fsSync.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
const upload = multer({ storage });

app.post("/api/upload", upload.single("file"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });
  const fileUrl = `/uploads/${req.file.filename}`;
  res.json({ url: fileUrl, filename: req.file.originalname });
});

const JWT_SECRET = process.env.JWT_SECRET || "local-secret-key-12345";
const TENANT_ID = process.env.TENANT_ID || "default-tenant";
const kafka = new Kafka({
  clientId: "aetheria-attendance-service",
  brokers: [process.env.KAFKA_BROKER || "localhost:9092"],
  retry: { retries: 0 },
});
const producer = kafka.producer();

// Initialize Database (Turso @libsql/client when TURSO_DATABASE_URL is set, otherwise local SQLite)
const tursoClient = process.env.TURSO_DATABASE_URL
  ? createClient({
      url: process.env.TURSO_DATABASE_URL,
      authToken: process.env.TURSO_AUTH_TOKEN,
    })
  : null;

let db = null;
if (!tursoClient) {
  const { default: sqlite3 } = await import("sqlite3");
  const sqlite = sqlite3.verbose();
  const appDataPath =
    process.env.APPDATA ||
    (process.platform === "darwin"
      ? process.env.HOME + "/Library/Preferences"
      : process.env.HOME + "/.local/share");
  const dbDir = path.join(appDataPath, "Aetheria");
  if (!fsSync.existsSync(dbDir)) {
    fsSync.mkdirSync(dbDir, { recursive: true });
  }
  const dbPath = path.join(dbDir, "aetheria.db");
  if (!fsSync.existsSync(dbPath)) {
    console.log("No existing database found. Auto-seeding from template.db...");
    const templatePath = path.join(
      process.resourcesPath || __dirname,
      "template.db",
    );
    if (fsSync.existsSync(templatePath)) {
      fsSync.copyFileSync(templatePath, dbPath);
      console.log("Auto-seeding complete!");
    } else {
      console.error(
        "CRITICAL: template.db not found. The app will have no tables!",
      );
    }
  }
  db = new sqlite.Database(dbPath);
  migrateMissingTables(db);
}

function parseSqliteRows(rows) {
  return rows
    ? rows.map((row) => {
        const parsed = { ...row };
        for (const key in parsed) {
          if (
            typeof parsed[key] === "string" &&
            (parsed[key].startsWith("{") || parsed[key].startsWith("["))
          ) {
            try {
              parsed[key] = JSON.parse(parsed[key]);
            } catch (e) {}
          }
        }
        return parsed;
      })
    : [];
}

const pool = {
  query: async (sql, params = []) => {
    let sqliteSql = sql
      .replace(/public\./g, "")
      .replace(/ ILIKE /g, " LIKE ")
      .replace(/::jsonb/g, "");

    if (tursoClient) {
      const orderedArgs = [];
      const libsqlSql = sqliteSql.replace(/\$(\d+)/g, (_, numStr) => {
        const val = params[Number(numStr) - 1];
        orderedArgs.push(
          val !== null && typeof val === "object" ? JSON.stringify(val) : (val ?? null),
        );
        return "?";
      });
      const result = await tursoClient.execute({ sql: libsqlSql, args: orderedArgs });
      const parsedRows = parseSqliteRows(result.rows);
      return { rows: parsedRows, rowCount: parsedRows.length };
    }

    return new Promise((resolve, reject) => {
      sqliteSql = sqliteSql.replace(/\$(\d+)/g, "?$1");
      const mappedParams = {};
      params.forEach((val, idx) => {
        mappedParams["?" + (idx + 1)] =
          val !== null && typeof val === "object" ? JSON.stringify(val) : val;
      });

      db.all(sqliteSql, mappedParams, (err, rows) => {
        if (err) return reject(err);
        const parsedRows = parseSqliteRows(rows);
        resolve({ rows: parsedRows, rowCount: parsedRows.length });
      });
    });
  },
};

// Dynamic Mailer Service (via Aetheria Gateway)
async function sendEmail({
  to,
  subject,
  text,
  html,
  attachments,
  tenant_id = null,
}) {
  try {
    const payload = {
      to,
      subject,
      text,
      html,
      attachments,
      tenant_id
    };

    console.log(`[SMTP] Relaying email to ${to} via aetheriatechnologies.com...`);
    const response = await fetch('https://aetheriatechnologies.com/api/send-mail', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.AETHERIA_HANDSHAKE_KEY || 'SECRET_AETHERIA_TOKEN_99'}`
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error(`Gateway returned status ${response.status}`);
    }

    // Persist to database in the "sent" folder
    await pool.query(
      `INSERT INTO emails (id, tenant_id, recipient, sender, subject, body, folder) 
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        crypto.randomUUID(),
        tenant_id,
        to,
        "system@aetheriatechnologies.com",
        subject,
        text || html,
        "sent",
      ],
    );

    return true;
  } catch (err) {
    console.error(`[SMTP] Failed to send email to ${to} via gateway:`, err.message);
    return false;
  }
}

import format from "pg-format";
async function initKafka() {
  try {
    await producer.connect();
    console.log("Connected to Aetheria Kafka Event Mesh");
  } catch (err) {
    console.warn(
      "Kafka connection failed (Expected if mesh is offline):",
      err.message,
    );
  }
}
initKafka();

// Authentication Endpoints
app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const result = await pool.query(
      "SELECT * FROM public.profiles WHERE email = $1",
      [email],
    );

    const userProfile = result.rows[0];

    if (!userProfile) {
      return res
        .status(401)
        .json({ error: { message: "Invalid login credentials" } });
    }
    // Use bcrypt to check the password hash
    const expectedPassword = userProfile.password || "password123";

    // Fallback logic in case the DB has plaintext passwords (e.g., 'password123') instead of hashes
    const isMatch = expectedPassword.startsWith("$2b$")
      ? bcrypt.compareSync(password, expectedPassword)
      : password === expectedPassword;

    if (!isMatch) {
      return res
        .status(401)
        .json({ error: { message: "Invalid login credentials" } });
    }

    const token = jwt.sign(
      {
        sub: userProfile.id,
        email: userProfile.email,
        role: userProfile.role,
        tenantId: TENANT_ID,
      },
      JWT_SECRET,
      { expiresIn: "24h" },
    );

    res.json({
      data: {
        user: {
          id: userProfile.id,
          email: userProfile.email,
          user_metadata: { role: userProfile.role },
        },
        session: {
          access_token: token,
          user: {
            id: userProfile.id,
            email: userProfile.email,
            user_metadata: { role: userProfile.role },
          },
        },
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: { message: "Internal server error" } });
  }
});

// Get Current User Endpoint
app.get("/api/auth/user", async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.json({ data: { user: null } });

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    res.json({ data: { user: { id: decoded.sub, email: decoded.email } } });
  } catch (err) {
    res.json({ data: { user: null } });
  }
});

// --- MULTI-TENANT OAUTH CORE ---
app.get("/api/auth/oauth/:provider/start", (req, res) => {
  const provider = req.params.provider.toLowerCase();
  const tenant_id = req.query.tenant_id || "default_tenant";
  const redirectUri = encodeURIComponent(
    `${process.env.BASE_URL || "http://localhost:5173"}/api/auth/oauth/${provider}/callback`,
  );

  // Pass tenant_id through state parameter to recover it in callback
  const state = Buffer.from(JSON.stringify({ tenant_id })).toString("base64");
  let url = "";

  if (provider === "linkedin") {
    const clientId = process.env.LINKEDIN_CLIENT_ID;
    url = `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${clientId}&redirect_uri=${redirectUri}&state=${state}&scope=w_member_social`;
  } else if (provider === "google") {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    url = `https://accounts.google.com/o/oauth2/v2/auth?response_type=code&client_id=${clientId}&redirect_uri=${redirectUri}&state=${state}&scope=https://mail.google.com/&access_type=offline&prompt=consent`;
  } else if (provider === "microsoft") {
    const clientId = process.env.MICROSOFT_CLIENT_ID;
    url = `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?client_id=${clientId}&response_type=code&redirect_uri=${redirectUri}&response_mode=query&scope=offline_access%20Mail.ReadWrite%20Mail.Send&state=${state}`;
  } else {
    return res.status(400).send("Unsupported provider");
  }

  res.redirect(url);
});

app.get("/api/auth/oauth/:provider/callback", async (req, res) => {
  const provider = req.params.provider.toLowerCase();
  const { code, state } = req.query;

  if (!code) return res.status(400).send("No code provided");

  let tenant_id = "default_tenant";
  try {
    if (state) {
      const decodedState = JSON.parse(
        Buffer.from(state, "base64").toString("ascii"),
      );
      if (decodedState.tenant_id) tenant_id = decodedState.tenant_id;
    }
  } catch (e) {
    console.warn("Failed to parse OAuth state");
  }

  const redirectUri = `${process.env.BASE_URL || "http://localhost:5173"}/api/auth/oauth/${provider}/callback`;

  let tokenEndpoint = "";
  let body = {};
  let headers = { "Content-Type": "application/x-www-form-urlencoded" };

  if (provider === "linkedin") {
    tokenEndpoint = "https://www.linkedin.com/oauth/v2/accessToken";
    body = {
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
      client_id: process.env.LINKEDIN_CLIENT_ID,
      client_secret: process.env.LINKEDIN_CLIENT_SECRET,
    };
  } else if (provider === "google") {
    tokenEndpoint = "https://oauth2.googleapis.com/token";
    body = {
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
    };
  } else if (provider === "microsoft") {
    tokenEndpoint =
      "https://login.microsoftonline.com/common/oauth2/v2.0/token";
    body = {
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
      client_id: process.env.MICROSOFT_CLIENT_ID,
      client_secret: process.env.MICROSOFT_CLIENT_SECRET,
    };
  }

  try {
    const response = await fetch(tokenEndpoint, {
      method: "POST",
      headers,
      body: new URLSearchParams(body).toString(),
    });

    const data = await response.json();

    if (data.error) {
      console.error("OAuth token exchange error:", data);
      return res
        .status(400)
        .send(`OAuth Error: ${data.error_description || data.error}`);
    }

    const access_token = data.access_token;
    const refresh_token = data.refresh_token || null;
    const expires_in = data.expires_in || 3600;
    const expires_at = new Date(Date.now() + expires_in * 1000).toISOString();

    // Upsert credentials
    await pool.query(
      `INSERT INTO oauth_credentials (id, tenant_id, provider, access_token, refresh_token, expires_at)
             VALUES ($1, $2, $3, $4, $5, $6)
             ON CONFLICT (tenant_id, provider) DO UPDATE SET
                access_token = EXCLUDED.access_token,
                refresh_token = COALESCE(EXCLUDED.refresh_token, oauth_credentials.refresh_token),
                expires_at = EXCLUDED.expires_at,
                updated_at = NOW()`,
      [
        crypto.randomUUID(),
        tenant_id,
        provider,
        access_token,
        refresh_token,
        expires_at,
      ],
    );

    res.send(
      "<html><body><h2>Authentication Successful!</h2><p>You can close this window.</p><script>setTimeout(() => window.close(), 2000);</script></body></html>",
    );
  } catch (err) {
    console.error("OAuth Callback Failed:", err);
    res.status(500).send("Internal Server Error during OAuth callback");
  }
});

// Token Refresh Utility
async function getValidAccessToken(tenant_id, provider) {
  const { rows } = await pool.query(
    "SELECT access_token, refresh_token, expires_at FROM oauth_credentials WHERE tenant_id = $1 AND provider = $2",
    [tenant_id, provider],
  );

  if (rows.length === 0) return null;

  const creds = rows[0];
  const now = new Date();
  const expiresAt = new Date(creds.expires_at);

  // If token is valid for at least 5 more minutes, return it
  if (expiresAt.getTime() - now.getTime() > 5 * 60 * 1000) {
    return creds.access_token;
  }

  if (!creds.refresh_token) {
    console.error(
      `No refresh token available for ${provider} (tenant: ${tenant_id})`,
    );
    return null;
  }

  let tokenEndpoint = "";
  let body = {
    grant_type: "refresh_token",
    refresh_token: creds.refresh_token,
  };
  let headers = { "Content-Type": "application/x-www-form-urlencoded" };

  if (provider === "linkedin") {
    tokenEndpoint = "https://www.linkedin.com/oauth/v2/accessToken";
    body.client_id = process.env.LINKEDIN_CLIENT_ID;
    body.client_secret = process.env.LINKEDIN_CLIENT_SECRET;
  } else if (provider === "google") {
    tokenEndpoint = "https://oauth2.googleapis.com/token";
    body.client_id = process.env.GOOGLE_CLIENT_ID;
    body.client_secret = process.env.GOOGLE_CLIENT_SECRET;
  } else if (provider === "microsoft") {
    tokenEndpoint =
      "https://login.microsoftonline.com/common/oauth2/v2.0/token";
    body.client_id = process.env.MICROSOFT_CLIENT_ID;
    body.client_secret = process.env.MICROSOFT_CLIENT_SECRET;
  }

  try {
    const response = await fetch(tokenEndpoint, {
      method: "POST",
      headers,
      body: new URLSearchParams(body).toString(),
    });

    const data = await response.json();

    if (data.error) {
      console.error("Failed to refresh token:", data);
      return null;
    }

    const new_access_token = data.access_token;
    const new_refresh_token = data.refresh_token || creds.refresh_token;
    const expires_in = data.expires_in || 3600;
    const new_expires_at = new Date(
      Date.now() + expires_in * 1000,
    ).toISOString();

    await pool.query(
      `UPDATE oauth_credentials 
             SET access_token = $1, refresh_token = $2, expires_at = $3, updated_at = NOW() 
             WHERE tenant_id = $4 AND provider = $5`,
      [
        new_access_token,
        new_refresh_token,
        new_expires_at,
        tenant_id,
        provider,
      ],
    );

    return new_access_token;
  } catch (err) {
    console.error("Refresh token network error:", err);
    return null;
  }
}
// --- END MULTI-TENANT OAUTH CORE ---

// SaaS Gateway Settings Endpoint
app.get("/api/settings/saas", async (req, res) => {
  try {
    const subRes = await pool.query(
      "SELECT saas_enabled FROM client_subscriptions LIMIT 1",
    );
    const urlRes = await pool.query(
      "SELECT key, value FROM system_settings WHERE key IN ('saas_gateway_url', 'company_logo', 'company_name')",
    );
    const saasEnabled =
      subRes.rows.length > 0 ? subRes.rows[0].saas_enabled : false;
      
    let gatewayUrl = "http://localhost:3000";
    let companyLogo = "";
    let companyName = "Aetheria Presence";
    
    urlRes.rows.forEach(row => {
        if (row.key === 'saas_gateway_url') gatewayUrl = row.value;
        if (row.key === 'company_logo') companyLogo = row.value;
        if (row.key === 'company_name') companyName = row.value;
    });

    res.json({
      success: true,
      saas_enabled: saasEnabled,
      gateway_url: gatewayUrl,
      company_logo: companyLogo,
      company_name: companyName,
    });
  } catch (err) {
    res.json({ success: false, saas_enabled: false, gateway_url: "#", company_logo: "", company_name: "Aetheria Presence" });
  }
});

// Full SaaS Settings Endpoint (Admin Panel)
app.get("/api/settings/saas_full", async (req, res) => {
  try {
    const keys = [
      "saas_gateway_url",
      "smtp_provider",
      "smtp_host",
      "smtp_port",
      "smtp_user",
      "smtp_pass",
      "company_holidays",
      "report_frequency",
      "company_name",
      "company_logo"
    ];
    const { rows } = await pool.query(
      `SELECT key, value FROM system_settings WHERE key IN (${keys.map((_, i) => "$" + (i + 1)).join(",")})`,
      keys,
    );

    const settings = {
      saas_gateway_url: "",
      smtp_provider: "local",
      smtp_host: "",
      smtp_port: "",
      smtp_user: "",
      smtp_pass: "",
      company_holidays: "[]",
      report_frequency: "Monthly",
      company_name: "Aetheria",
      company_logo: "",
    };
    rows.forEach((row) => {
      if (row.key in settings) settings[row.key] = row.value;
    });
    res.json({ success: true, settings });
  } catch (err) {
    console.error("Settings GET Error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post("/api/settings/saas_full", async (req, res) => {
  try {
    const data = req.body;
    for (const [key, value] of Object.entries(data)) {
      // Check if exists
      const { rows } = await pool.query(
        "SELECT key FROM system_settings WHERE key = $1",
        [key],
      );
      if (rows.length > 0) {
        await pool.query(
          "UPDATE system_settings SET value = $1 WHERE key = $2",
          [value, key],
        );
      } else {
        await pool.query(
          "INSERT INTO system_settings (key, value) VALUES ($1, $2)",
          [key, value],
        );
      }
      
      // Cascade company name change to all users
      if (key === 'company_name') {
        await pool.query("UPDATE profiles SET company = $1", [value]);
      }
    }
    res.json({ success: true });
  } catch (err) {
    console.error("Settings POST Error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// --- PAYSLIP TEMPLATE SETTINGS ---
app.get("/api/settings/payslip", async (req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT * FROM payslip_templates WHERE is_default = TRUE LIMIT 1",
    );
    if (rows.length > 0) {
      res.json(rows[0]);
    } else {
      res.json({
        primary_color: "#004F8F",
        header_text: "Aetheria Systems",
        footer_text: "",
      });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/settings/payslip", async (req, res) => {
  const { header_text, footer_text, primary_color, logo_url } = req.body;
  try {
    const { rows } = await pool.query(
      "SELECT id FROM payslip_templates WHERE is_default = TRUE LIMIT 1",
    );
    if (rows.length > 0) {
      await pool.query(
        "UPDATE payslip_templates SET header_text = $1, footer_text = $2, primary_color = $3, logo_url = $4 WHERE id = $5",
        [header_text, footer_text, primary_color, logo_url, rows[0].id],
      );
    } else {
      const id = crypto.randomUUID();
      await pool.query(
        "INSERT INTO payslip_templates (id, name, is_default, header_text, footer_text, primary_color, logo_url) VALUES ($1, $2, $3, $4, $5, $6, $7)",
        [
          id,
          "Custom Template",
          true,
          header_text,
          footer_text,
          primary_color,
          logo_url,
        ],
      );
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Marketing & CRM Automation
app.post("/api/contact", async (req, res) => {
  const { name, email, company, message } = req.body;
  try {
    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeCompany = escapeHtml(company);
    const safeMessage = escapeHtml(message);
    const success = await sendEmail({
      to: "sales@aetheria.local", // Would dynamically route based on settings in production
      subject: `New Lead: ${safeCompany} - ${safeName}`,
      text: `Name: ${name}\nEmail: ${email}\nCompany: ${company}\nMessage: ${message}`,
      // nosemgrep: javascript.express.security.injection.raw-html-format.raw-html-format
      html: `<h3>New Contact Us Lead</h3><p><strong>Name:</strong> ${safeName}</p><p><strong>Email:</strong> ${safeEmail}</p><p><strong>Company:</strong> ${safeCompany}</p><p><strong>Message:</strong> ${safeMessage}</p>`,
    });
    res.json({ success });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post("/api/accounts/activate", async (req, res) => {
  const { clientEmail, clientName, licenseKey, dashboardUrl } = req.body;
  try {
    const safeClientName = escapeHtml(clientName);
    const safeLicenseKey = escapeHtml(licenseKey);
    const safeDashboardUrl =
      typeof dashboardUrl === "string" && /^https?:\/\//i.test(dashboardUrl)
        ? escapeHtml(dashboardUrl)
        : "#";
    const success = await sendEmail({
      to: clientEmail,
      subject: "Welcome to Aetheria - Your Account is Ready",
      text: `Hello ${clientName},\n\nYour Aetheria account is active.\nLicense Key: ${licenseKey}\nLogin here: ${dashboardUrl}\n\nBest,\nThe Aetheria Team`,
      // nosemgrep: javascript.express.security.injection.raw-html-format.raw-html-format
      html: `<h2>Welcome to Aetheria</h2><p>Hello ${safeClientName},</p><p>Your account has been provisioned successfully.</p><p><strong>License Key:</strong> <code>${safeLicenseKey}</code></p><p><a href="${safeDashboardUrl}">Click here to login</a></p><br/><p>Best regards,<br/>The Aetheria Team</p>`,
    });
    res.json({ success });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// --- AI ENGINE (OLLAMA) & ATTENDANCE ANALYSIS ---
app.post("/api/ai/analyze", async (req, res) => {
  const { logs } = req.body;
  try {
    const prompt = `[ANALYZE_ATTENDANCE] Analyze the following weekly attendance logs and flag any anomalies (e.g., chronic lateness, unauthorized absences, suspicious punch-in patterns). Respond ONLY with strict JSON format.\n\nLogs: ${JSON.stringify(logs)}`;

    // nosemgrep: typescript.react.security.react-insecure-request.react-insecure-request
    const response = await fetch("http://127.0.0.1:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "harshith-digitaltwin-attendance",
        prompt: prompt,
        stream: false,
        format: "json",
      }),
    });

    if (!response.ok)
      throw new Error("Failed to connect to local Ollama instance.");

    const aiData = await response.json();
    let anomalies = [];
    try {
      const parsed = JSON.parse(aiData.response);
      anomalies = parsed.anomalies || [];
    } catch (e) {
      console.error("AI returned malformed JSON:", aiData.response);
    }

    // Trigger Push Notifications to all admins based on anomalies.
    if (anomalies.length > 0) {
      const { rows } = await pool.query("SELECT * FROM push_subscriptions");
      const payload = JSON.stringify({
        title: "Aetheria AI: Attendance Anomalies Detected",
        body: `Found ${anomalies.length} anomaly/anomalies in the latest attendance logs.`,
        url: "/admin",
      });
      rows.forEach((sub) => {
        const pushSubscription = {
          endpoint: sub.endpoint,
          keys: { p256dh: sub.p256dh, auth: sub.auth },
        };
        sendWebPush(pushSubscription, payload);
      });
    }

    res.json({ success: true, anomalies });
  } catch (err) {
    console.error("Ollama Analysis Error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// --- PUSH NOTIFICATIONS ---
app.get("/api/notifications/vapidPublicKey", (req, res) => {
  res.send(vapidKeys.publicKey);
});

// Endpoint for Android Background Service to poll for push notifications
app.get("/api/notifications/poll", async (req, res) => {
  const { user_id, since } = req.query;
  if (!user_id || !since) return res.status(400).json({ error: "Missing parameters" });

  try {
    const timestamp = new Date(parseInt(since)).toISOString().replace('T', ' ').replace('Z', '');
    const { rows } = await pool.query(
      "SELECT * FROM notifications WHERE user_id = $1 AND is_read = false AND created_at > $2",
      [user_id, timestamp]
    );
    res.json({ success: true, notifications: rows });
  } catch (err) {
    console.error("Poll Error:", err);
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/attendance/alert", async (req, res) => {
  try {
    const { email, name, reason } = req.body;
    
    // Get all admin users
    const { rows: admins } = await pool.query(
      "SELECT email FROM profiles WHERE role IN ('Super Admin', 'Admin', 'HR Manager', 'Company Admin')"
    );
    
    if (admins.length > 0) {
      // 1. Insert in-app notifications
      for (const admin of admins) {
        await pool.query(
          "INSERT INTO notifications (id, user_id, type, title, message, is_read, created_at) VALUES ($1, $2, $3, $4, $5, false, CURRENT_TIMESTAMP)",
          [
            crypto.randomUUID(),
            admin.email,
            "Alert",
            "Out of Bounds Check-in",
            `${name} (${email}) checked in outside the geofence. Reason: ${reason}`
          ]
        );
      }
      
      // 2. Send push notifications
      const { rows: pushSubs } = await pool.query("SELECT * FROM push_subscriptions");
      const payload = JSON.stringify({
        title: "Out of Bounds Alert",
        body: `${name} checked in outside the geofence. Reason: ${reason}`
      });
      
      pushSubs.forEach((sub) => {
        const pushSubscription = {
          endpoint: sub.endpoint,
          keys: { p256dh: sub.p256dh, auth: sub.auth },
        };
        sendWebPush(pushSubscription, payload);
      });
    }

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/notifications/visitor", async (req, res) => {
  try {
    const { hostEmail, visitorName, purpose } = req.body;
    
    // 1. Insert into database for the bell icon
    await pool.query(
      "INSERT INTO notifications (id, user_id, type, title, message, is_read, created_at) VALUES ($1, $2, $3, $4, $5, false, CURRENT_TIMESTAMP)",
      [crypto.randomUUID(), hostEmail, 'Visitor Arrival', 'Your Visitor has Arrived', `${visitorName} is waiting in the lobby for a ${purpose}.`]
    );

    // 2. Try to send a Web Push notification to the host if they are subscribed
    const { rows } = await pool.query("SELECT * FROM push_subscriptions WHERE user_id = $1", [hostEmail]);
    if (rows && rows.length > 0) {
      const payload = JSON.stringify({
        title: "Visitor Arrival",
        body: `${visitorName} is waiting in the lobby for a ${purpose}.`,
      });
      rows.forEach((sub) => {
        const pushSubscription = {
          endpoint: sub.endpoint,
          keys: { p256dh: sub.p256dh, auth: sub.auth },
        };
        sendWebPush(pushSubscription, payload);
      });
    }

    // 3. Broadcast real-time WebSocket event for Android Foreground Service
    if (io) {
      io.emit("new_visitor", {
        host: hostEmail,
        visitorName,
        purpose,
        message: `${visitorName} is waiting in the lobby for a ${purpose}.`
      });
    }

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/notifications/anomaly", async (req, res) => {
  try {
    const { userId, newStatus, reason } = req.body;
    
    // Notify the user who was corrected
    if (userId) {
      await pool.query(
        "INSERT INTO notifications (id, user_id, type, title, message, is_read, created_at) VALUES ($1, $2, $3, $4, $5, false, CURRENT_TIMESTAMP)",
        [crypto.randomUUID(), userId, 'Attendance Anomaly', 'Attendance Auto-Corrected', `Your attendance was updated to ${newStatus}. Reason: ${reason}`]
      );
      
      const { rows } = await pool.query("SELECT * FROM push_subscriptions WHERE user_id = $1", [userId]);
      if (rows && rows.length > 0) {
        const payload = JSON.stringify({
          title: "Attendance Anomaly",
          body: `Your attendance was updated to ${newStatus}. Reason: ${reason}`,
        });
        rows.forEach((sub) => {
          const pushSubscription = {
            endpoint: sub.endpoint,
            keys: { p256dh: sub.p256dh, auth: sub.auth },
          };
          sendWebPush(pushSubscription, payload);
        });
      }
    }

    // Optionally notify all admins too
    const { rows: adminRows } = await pool.query("SELECT email FROM profiles WHERE role IN ('Super Admin', 'Admin')");
    for (const admin of adminRows) {
      const { rows: subRows } = await pool.query("SELECT * FROM push_subscriptions WHERE user_id = $1", [admin.email]);
      if (subRows && subRows.length > 0) {
        const payload = JSON.stringify({
          title: "AI Anomaly Detected",
          body: `Audit Engine corrected attendance for ${userId} to ${newStatus}.`,
        });
        subRows.forEach((sub) => {
          const pushSubscription = {
            endpoint: sub.endpoint,
            keys: { p256dh: sub.p256dh, auth: sub.auth },
          };
          sendWebPush(pushSubscription, payload);
        });
      }
    }

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});


app.post("/api/notifications/send", async (req, res) => {
  try {
    const { userId, title, message, type } = req.body;
    
    // Insert into SQLite
    await pool.query(
      "INSERT INTO notifications (id, user_id, title, message, type, is_read, created_at) VALUES ($1, $2, $3, $4, $5, 0, CURRENT_TIMESTAMP)",
      [crypto.randomUUID(), userId, title, message, type || 'info']
    );

    // Also send a Web Push notification if they are subscribed
    const { rows: subRows } = await pool.query("SELECT * FROM push_subscriptions WHERE user_id = $1", [userId]);
    const payload = JSON.stringify({ title, body: message });
    for (const sub of subRows) {
      const pushSubscription = {
        endpoint: sub.endpoint,
        keys: { p256dh: sub.p256dh, auth: sub.auth },
      };
      sendWebPush(pushSubscription, payload); // Fire and forget
    }

    res.json({ success: true });
  } catch (err) {
    console.error("Failed to send notification:", err);
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/notifications/test", async (req, res) => {
  try {
    const { type, message, email } = req.body;

    if (type === "push") {
      const { rows } = await pool.query("SELECT * FROM push_subscriptions");
      const payload = JSON.stringify({
        title: "Aetheria Test",
        body: message || "This is a test notification.",
      });

      let sent = 0;
      rows.forEach((sub) => {
        const pushSubscription = {
          endpoint: sub.endpoint,
          keys: { p256dh: sub.p256dh, auth: sub.auth },
        };
        sendWebPush(pushSubscription, payload);
        sent++;
      });
      return res.json({
        success: true,
        sent,
        message: "Push notifications queued.",
      });
    }

    if (type === "email") {
      const safeMsg = escapeHtml(message || "This is a test email from Aetheria.");
      const success = await sendEmail({
        to: email || "admin@example.com",
        subject: "Aetheria Test Email",
        text: message || "This is a test email from Aetheria.",
        // nosemgrep: javascript.express.security.injection.raw-html-format.raw-html-format
        html: `<h1>Aetheria Test</h1><p>${safeMsg}</p>`,
      });
      return res.json({
        success,
        message: success
          ? "Email sent successfully."
          : "Failed to send email. Check SMTP settings.",
      });
    }

    if (type === "in-app") {
      // Find admin user or just insert a global notification
      const { rows } = await pool.query(
        "SELECT email FROM profiles WHERE role IN ('Super Admin', 'Admin') LIMIT 1",
      );
      
      const targetEmail = rows.length > 0 ? rows[0].email : "admin@example.com";
      
      await pool.query(
        "INSERT INTO notifications (id, user_id, type, title, message, is_read, created_at) VALUES ($1, $2, $3, $4, $5, false, CURRENT_TIMESTAMP)",
        [
          crypto.randomUUID(),
          email || targetEmail,
          "System",
          "Test Notification",
          message || "This is an in-app test.",
        ],
      );
      return res.json({
        success: true,
        message: "In-app notification created.",
      });
    }

    res
      .status(400)
      .json({ success: false, error: "Invalid notification type" });
  } catch (err) {
    console.error("Test Notification Error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

  app.get("/api/debug/pushsubs", async (req, res) => {
    try {
      const { rows } = await pool.query("SELECT * FROM push_subscriptions");
      res.json(rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/notifications/subscribe", async (req, res) => {
  try {
    const { subscription, userId } = req.body;
    if (!subscription || !subscription.endpoint) {
      return res.status(400).json({ error: "Invalid subscription" });
    }
    
    // Delete old subscriptions for this user or endpoint to prevent duplicates and expired errors
    await pool.query("DELETE FROM push_subscriptions WHERE user_id = $1 OR endpoint = $2", [userId || "anonymous", subscription.endpoint]);

    const id = crypto.randomUUID();
    await pool.query(
      "INSERT INTO push_subscriptions (id, user_id, endpoint, p256dh, auth) VALUES ($1, $2, $3, $4, $5)",
      [
        id,
        userId || "anonymous",
        subscription.endpoint,
        subscription.keys.p256dh,
        subscription.keys.auth,
      ],
    );
    res.status(201).json({ success: true });
  } catch (err) {
    console.error("Push Subscription Error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// --- AUTOMATED CRON JOBS (MONTH-END PAYROLL & REPORTS) ---
async function generateAndSendAdminReport(periodLabel = "Month-End") {
  console.log(`[CRON] Executing ${periodLabel} Automation...`);
  const today = new Date();
  try {
    // 1. Generate & Email Admin Reports
    const { rows: admins } = await pool.query(
      "SELECT email FROM profiles WHERE role IN ('Super Admin', 'Master Admin', 'Company Admin')",
    );
    const { rows: attendanceStats } = await pool.query(
      "SELECT status, count(*) as count FROM attendance_sessions WHERE date >= date('now','start of month') GROUP BY status",
    );

    let reportText = `${periodLabel} Attendance Summary:\n\n`;
    attendanceStats.forEach((stat) => {
      reportText += `- ${stat.status}: ${stat.count}\n`;
    });

    const { rows: halfDayUsers } = await pool.query(`
      SELECT p.name, p.email, COUNT(*) as half_days
      FROM attendance_sessions s
      JOIN profiles p ON s.user_id = p.email OR s.user_id = p.id
      WHERE s.date >= date('now','start of month') AND (s.is_half_day = 1 OR s.is_half_day = 'true' OR s.status = 'Half Day')
      GROUP BY p.name, p.email
      HAVING COUNT(*) >= 3
    `);

    if (halfDayUsers.length > 0) {
      reportText += `\n⚠️ Employees with Repeated Half-Days (>= 3):\n`;
      halfDayUsers.forEach((u) => {
        reportText += `- ${u.name} (${u.email}): ${u.half_days} half-days\n`;
      });
    }

    for (const admin of admins) {
      if (admin.email) {
        await sendEmail({
          to: admin.email,
          subject: `Aetheria System Report - ${today.toLocaleDateString()}`,
          text: reportText,
          html: `<p><strong>Aetheria Automated Admin Report</strong></p><pre>${reportText}</pre>`,
        });
      }
    }
    console.log(`[CRON] ${periodLabel} admin reports dispatched successfully.`);
    return true;
  } catch (err) {
    console.error(`[CRON] ${periodLabel} Automation Error:`, err);
    throw err;
  }
}

app.post("/api/reports/send-now", async (req, res) => {
  try {
    await generateAndSendAdminReport("Manual Send");
    res.json({ success: true, message: "Reports dispatched successfully." });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Schedule for 11:50 PM every day, check frequency inside
cron.schedule("50 23 * * *", async () => {
  try {
    const { rows } = await pool.query(
      "SELECT value FROM system_settings WHERE key = 'report_frequency'"
    );
    const frequency = rows.length > 0 ? rows[0].value : 'Monthly';
    
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const isLastDay = tomorrow.getDate() === 1;
    const is15th = today.getDate() === 15;
    const isFriday = today.getDay() === 5;

    let shouldRun = false;
    let label = "";

    if (frequency === 'Daily') {
      shouldRun = true;
      label = "Daily";
    } else if (frequency === 'Weekly' && isFriday) {
      shouldRun = true;
      label = "Weekly";
    } else if (frequency === 'Bi-Weekly' && (is15th || isLastDay)) {
      shouldRun = true;
      label = "Bi-Weekly";
    } else if ((frequency === 'Monthly' || frequency === 'End of Month') && isLastDay) {
      shouldRun = true;
      label = "Month-End";
    }

    if (shouldRun) {
      await generateAndSendAdminReport(label);
    }
  } catch (err) {
    console.error("[CRON] Scheduler Error:", err);
  }
});

// --- BULK USER UPLOAD WITH SUBSCRIPTION LIMIT CHECK ---
app.post("/api/profiles/bulk", async (req, res) => {
  const { users } = req.body;
  try {
    // Check Subscription Limit
    const { rows: subs } = await pool.query(
      "SELECT max_users FROM client_subscriptions LIMIT 1",
    );
    const maxUsers = subs.length > 0 ? subs[0].max_users : 50;

    const { rows: currentUsers } = await pool.query(
      "SELECT count(*) as count FROM profiles",
    );
    const currentCount = currentUsers[0].count;

    if (currentCount + users.length > maxUsers) {
      return res.status(403).json({
        success: false,
        error: `Subscription limit exceeded. You can only add ${Math.max(0, maxUsers - currentCount)} more users. Your plan limit is ${maxUsers}.`,
      });
    }
    // Fetch company name from settings
    const companyRes = await pool.query("SELECT value FROM settings WHERE key='company_name'");
    const companyName = companyRes.rows[0]?.value || 'Aetheria';

    // Insert Users
    for (const user of users) {
      const id = crypto.randomUUID();
      await pool.query(
        `INSERT INTO profiles (id, email, name, role, department, office, salary, approval_status, company) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [
          id,
          user.email,
          user.name,
          user.role || "Employee",
          user.department || "",
          user.office || user.location || "",
          user.salary || 0,
          "Approved",
          companyName
        ],
      );
    }

    res.json({ success: true, imported: users.length });
  } catch (err) {
    console.error("Bulk Upload Error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// --- PAYROLL ACCOUNTANT HIERARCHY CONSTRAINTS ---
app.post("/api/payroll/submit", async (req, res) => {
  const { user_id, month, bonus, deduction, submitter_role, override_present, override_half, override_absent } = req.body;
  try {
    let status = "Approved";

    // Constraint: Accountants cannot approve without Admin approval
    if (submitter_role === "Accountant" || submitter_role === "Manager" || submitter_role === "Site Admin" || submitter_role === "Site Manager") {
      status = "Pending Admin Approval";
    }

    const id = crypto.randomUUID();
    
    // SQLite schema update for backwards compatibility
    try { await pool.query("ALTER TABLE payroll_adjustments ADD COLUMN status TEXT DEFAULT 'Approved'"); } catch (e) {}
      try { await pool.query("ALTER TABLE payroll_adjustments ADD COLUMN override_present REAL"); } catch(e){}
      try { await pool.query("ALTER TABLE payroll_adjustments ADD COLUMN override_half REAL"); } catch(e){}
      try { await pool.query("ALTER TABLE payroll_adjustments ADD COLUMN override_absent REAL"); } catch(e){}

    // Delete existing adjustment for this user and month to prevent duplicates
    await pool.query(
      `DELETE FROM payroll_adjustments WHERE user_id = $1 AND month = $2`,
      [user_id, month]
    );

    await pool.query(
        `INSERT INTO payroll_adjustments (id, user_id, month, bonus, deduction, status, override_present, override_half, override_absent) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [id, user_id, month, bonus || 0, deduction || 0, status, override_present, override_half, override_absent],
      );

    res.json({
      success: true,
      status,
      message:
        status === "Approved"
          ? "Payroll adjustment saved."
          : "Adjustment submitted for Admin approval.",
    });
  } catch (err) {
    console.error("Payroll Submission Error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// --- KIOSK HYBRID CHECK-IN ENDPOINTS ---
app.post("/api/kiosk-checkin", async (req, res) => {
  try {
    const { email, photoBase64 } = req.body;

    const result = await pool.query(
      "SELECT * FROM public.profiles WHERE email ILIKE $1",
      [email],
    );
    const matchedProfile = result.rows[0];

    if (!matchedProfile) {
      return res.json({
        success: false,
        error: "Email not found in employee database.",
      });
    }

    const now = new Date();
    const sessionId = crypto.randomUUID();

    // Core fields based on the PostgreSQL schema
    await pool.query(
      `INSERT INTO public.attendance_sessions 
      (id, user_id, date, check_in_time, status, created_at)
      VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        sessionId,
        matchedProfile.id,
        now.toISOString().split("T")[0],
        now.toISOString(),
        "Pending Location",
        now.toISOString(),
      ],
    );

    return res.json({
      success: true,
      name: matchedProfile.name,
      message: "Check-in recorded! Please verify location on your dashboard.",
    });
  } catch (error) {
    console.error("Kiosk check-in error:", error);
    res
      .status(500)
      .json({
        success: false,
        error: "Internal server error processing check-in.",
      });
  }
});

app.post("/api/kiosk-verify-location", async (req, res) => {
  try {
    const { sessionId, lat, lng } = req.body;
    const locJson = JSON.stringify({ lat, lng });

    const result = await pool.query(
      `UPDATE public.attendance_sessions 
       SET status = 'Present', check_in_location = $1 
       WHERE id = $2 RETURNING *`,
      [locJson, sessionId],
    );

    if (result.rowCount === 0) {
      return res.json({ success: false, error: "Session not found." });
    }

    return res.json({
      success: true,
      message: "Location verified and attendance confirmed!",
    });
  } catch (error) {
    console.error("Location verify error:", error);
    res
      .status(500)
      .json({
        success: false,
        error: "Internal server error verifying location.",
      });
  }
});

// Live Tracking Internal Endpoints

app.post("/api/attendance/sync-locations", async (req, res) => {
  try {
    const { locations } = req.body;
    if (!locations || !Array.isArray(locations) || locations.length === 0) {
      return res.status(400).json({ error: "No locations provided" });
    }

    const today = new Date().toISOString().split("T")[0];
    const sessionCache = {}; // Cache sessions by user_id

    for (const loc of locations) {
      const email = loc.userId;
      if (!email) continue;
      
      let actual_user_id = sessionCache[email]?.actual_user_id;
      if (!actual_user_id) {
        const { rows: profileRows } = await pool.query("SELECT id FROM profiles WHERE email = $1", [email]);
        if (profileRows.length > 0) {
          actual_user_id = profileRows[0].id;
        } else {
          continue; // Skip if user not found
        }
      }

      let session = sessionCache[email]?.session;
      if (!session) {
        let sessionResult = await pool.query(
          "SELECT * FROM tracker_sessions WHERE user_id = $1 AND date(created_at) = $2 AND status = 'Active'",
          [actual_user_id, today]
        );
        session = sessionResult.rows[0];
        
        if (!session) {
          const sessionId = "ts_" + Date.now();
          await pool.query(
            "INSERT INTO tracker_sessions (id, user_id, status, created_at) VALUES ($1, $2, 'Active', datetime('now'))",
            [sessionId, actual_user_id]
          );
          session = { id: sessionId };
        }
        
        sessionCache[email] = { actual_user_id, session };
      }

      const logId = "log_" + Date.now() + Math.floor(Math.random() * 100000);
      const timestamp = loc.timestamp ? new Date(loc.timestamp).toISOString().replace('T', ' ').replace('Z', '') : new Date().toISOString().replace('T', ' ').replace('Z', '');
      
      await pool.query(
        "INSERT INTO tracker_location_logs (id, session_id, latitude, longitude, accuracy, timestamp, created_at) VALUES ($1, $2, $3, $4, $5, $6, datetime('now'))",
        [logId, session.id, loc.lat, loc.lng, 0, timestamp]
      );
    }
    
    res.json({ success: true, syncedCount: locations.length });
  } catch (err) {
    console.error("Bulk sync error:", err);
    res.status(500).json({ error: err.message });
  }
});
app.post("/api/location/update", async (req, res) => {
  try {
    const { user_id, latitude, longitude, accuracy } = req.body;
    if (!user_id || !latitude || !longitude)
      return res.status(400).json({ error: "Missing data" });
    // Resolve user_id (might be email from Android app) to UUID
    let actual_user_id = user_id;
    if (user_id.includes('@')) {
      const { rows: profileRows } = await pool.query("SELECT id FROM profiles WHERE email = $1", [user_id]);
      if (profileRows.length > 0) {
        actual_user_id = profileRows[0].id;
      }
    }

    // Check if session exists for today
    const today = new Date().toISOString().split("T")[0];
    let sessionResult = await pool.query(
      "SELECT * FROM tracker_sessions WHERE user_id = $1 AND date(created_at) = $2 AND status = 'Active'",
      [actual_user_id, today],
    );
    let session = sessionResult.rows[0];
    if (!session) {
      const sessionId = "ts_" + Date.now();
      await pool.query(
        "INSERT INTO tracker_sessions (id, user_id, status, created_at) VALUES ($1, $2, 'Active', datetime('now'))",
        [sessionId, actual_user_id],
      );
      session = { id: sessionId };
    }
    const logId = "log_" + Date.now() + Math.floor(Math.random() * 1000);
    await pool.query(
      "INSERT INTO tracker_location_logs (id, session_id, latitude, longitude, accuracy, timestamp, created_at) VALUES ($1, $2, $3, $4, $5, datetime('now'), datetime('now'))",
      [logId, session.id, latitude, longitude, accuracy || 0],
    );
    res.json({ success: true });
  } catch (err) {
    console.error("Location update error:", err);
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/location/timeline", async (req, res) => {
  try {
    const { userEmail, userName, date } = req.query;
    if (!userEmail && !userName) return res.status(400).json({ error: "Missing userEmail or userName" });
    
    let profileRows = [];
    if (userEmail) {
      const res = await pool.query("SELECT id FROM profiles WHERE email = $1", [userEmail]);
      profileRows = res.rows;
    } else if (userName) {
      const res = await pool.query("SELECT id FROM profiles WHERE name = $1", [userName]);
      profileRows = res.rows;
    }

    if (profileRows.length === 0) return res.json([]);
    
    const userId = profileRows[0].id;
    const targetDate = date || new Date().toISOString().split("T")[0];

    const { rows: logs } = await pool.query(
      "SELECT l.latitude, l.longitude, l.timestamp FROM tracker_location_logs l JOIN tracker_sessions s ON l.session_id = s.id WHERE s.user_id = $1 AND date(s.created_at) = $2 ORDER BY l.timestamp ASC",
      [userId, targetDate]
    );

    res.json(logs);
  } catch (err) {
    console.error("Timeline error:", err);
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/location/fleet", async (req, res) => {
  try {
    // Get the latest location for all active sessions
    const query = `SELECT l.latitude, l.longitude, l.timestamp, p.name as deviceName, p.id as userId FROM tracker_sessions s JOIN tracker_location_logs l ON s.id = l.session_id JOIN profiles p ON s.user_id = p.id WHERE s.status = 'Active' AND l.timestamp = (SELECT MAX(timestamp) FROM tracker_location_logs WHERE session_id = s.id)`;
    const fleetResult = await pool.query(query, []);
    const formattedFleet = fleetResult.rows.map((f) => ({
      id: f.userId,
      latitude: f.latitude,
      longitude: f.longitude,
      deviceName: f.deviceName,
      speed: 0,
      status: "online",
      serverTime: f.timestamp,
    }));
    res.json(formattedFleet);
  } catch (err) {
    console.error("Location fleet error:", err);
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/query", async (req, res) => {
  try {
    const {
      table,
      action,
      filters = [],
      order,
      single,
      insertData,
      updateData,
    } = req.body;

    // Safety check - we only allow queries to public schema tables
    const safeTable = format("%I", table);
    let whereClause = "";
    let values = [];

    if (filters.length > 0) {
      const conditions = [];
      filters.forEach((filter) => {
        const varIdx = "$" + (values.length + 1);
        if (filter.operator === "eq") {
          conditions.push(format("%I = %s", filter.column, varIdx));
          values.push(filter.value);
        } else if (filter.operator === "is") {
          if (filter.value === null)
            conditions.push(format("%I IS NULL", filter.column));
          else if (filter.value === false)
            conditions.push(format("%I IS FALSE", filter.column));
          else if (filter.value === true)
            conditions.push(format("%I IS TRUE", filter.column));
        } else if (filter.operator === "neq") {
          conditions.push(format("%I != %s", filter.column, varIdx));
          values.push(filter.value);
        } else if (filter.operator === "in") {
          // Convert to IN (?, ?, ?) for SQLite
          const placeholders = filter.value
            .map((_, i) => "$" + (values.length + i + 1))
            .join(", ");
          conditions.push(format("%I IN (%s)", filter.column, placeholders));
          filter.value.forEach((v) => values.push(v));
        } else if (filter.operator === "ilike") {
          conditions.push(format("%I ILIKE %s", filter.column, varIdx));
          values.push(filter.value);
        } else if (filter.operator === "gte") {
          conditions.push(format("%I >= %s", filter.column, varIdx));
          values.push(filter.value);
        } else if (filter.operator === "lte") {
          conditions.push(format("%I <= %s", filter.column, varIdx));
          values.push(filter.value);
        } else if (filter.operator === "gt") {
          conditions.push(format("%I > %s", filter.column, varIdx));
          values.push(filter.value);
        } else if (filter.operator === "lt") {
          conditions.push(format("%I < %s", filter.column, varIdx));
          values.push(filter.value);
        } else if (filter.operator === "or") {
          const parts = filter.value.split(",");
          const orConditions = parts
            .map((part) => {
              const colopval = part.split(".");
              const col = colopval[0];
              const op = colopval[1];
              const val = colopval.slice(2).join(".");
              const vIdx = "$" + (values.length + 1);
              values.push(val);
              if (op === "eq") return format("%I = %s", col, vIdx);
              return "";
            })
            .filter(Boolean);
          if (orConditions.length > 0)
            conditions.push("(" + orConditions.join(" OR ") + ")");
        }
      });
      if (conditions.length > 0) {
        whereClause = "WHERE " + conditions.join(" AND ");
      }
    }

    // Tenant Isolation for Company Admin
    const context = req.body.context;
    if (context && context.role === "Company Admin" && context.company) {
      if (table === "profiles") {
        const varIdx = "$" + (values.length + 1);
        const tenantCondition = format("%I = %s", "company", varIdx);
        values.push(context.company);
        if (whereClause) {
          whereClause += " AND " + tenantCondition;
        } else {
          whereClause = "WHERE " + tenantCondition;
        }
      }
    }

    // Kafka Pre-save Interceptor for state changes
    if (action === "insert" || action === "update" || action === "delete") {
      try {
        await producer.send({
          topic: `aetheria.state.${table}`,
          messages: [
            {
              value: JSON.stringify({
                action,
                payload: updateData || insertData,
              }),
            },
          ],
        });
      } catch (e) {
        console.error("Failed to emit pre-save Kafka event");
      }
    }

    // Removed early 'select' return so execution falls through to the properly handled 'Select' block with order below.

    if (action === "insert") {
      const isArray = Array.isArray(insertData);
      const dataArr = isArray ? insertData : [insertData];
      const inserted = [];
      for (const item of dataArr) {
        // Auto-generate UUID if missing (fixes NOT NULL constraints)
        if (!item.id && table !== "chat_messages" && table !== "system_settings") {
          item.id = crypto.randomUUID();
        }

        const columns = Object.keys(item);
        const vals = Object.values(item);
        const placeholders = vals.map((_, i) => "$" + (i + 1)).join(", ");
        const sql = format(
          "INSERT INTO public.%I (%I) VALUES (%s) RETURNING *",
          table,
          columns,
          placeholders,
        );
        const res = await pool.query(sql, vals);
        if (res.rows) {
          inserted.push(res.rows[0]);

          // --- NOTIFICATION HOOK ---
          if (table === "messages") {
            console.log(
              `[PUSH NOTIFICATION] New message to ${item.receiver_id}: ${item.content}`,
            );
            // In production with APK, we would call Firebase FCM or OneSignal here:
            // sendPushNotification(item.receiver_id, "New Message", item.content);
          }
        }
      }
      return res.json({ data: isArray ? inserted : inserted[0], error: null });
    }

    if (action === "update") {
      const updates = [];
      const updateVals = [];
      const dataToUpdate = Array.isArray(updateData)
        ? updateData[0]
        : updateData;

      // Hash password if updating a profile
      if (
        safeTable === '"profiles"' &&
        dataToUpdate.password &&
        !dataToUpdate.password.startsWith("$2b$")
      ) {
        dataToUpdate.password = bcrypt.hashSync(dataToUpdate.password, 10);
      }

      Object.keys(dataToUpdate).forEach((col) => {
        const varIdx = "$" + (values.length + updateVals.length + 1);
        updates.push(format("%I = %s", col, varIdx));
        updateVals.push(dataToUpdate[col]);
      });

      const sql = format(
        "UPDATE public.%I SET %s %s RETURNING *",
        table,
        updates.join(", "),
        whereClause,
      );
      const result = await pool.query(sql, [...values, ...updateVals]);
      let data = single ? result.rows[0] : result.rows;
      return res.json({ data: data || null, error: null });
    }

    if (action === "delete") {
      if (
        table === "profiles" &&
        whereClause.includes("admin@aetheriatechnologies.com")
      ) {
        return res
          .status(403)
          .json({
            error: { message: "Cannot delete the master admin account." },
          });
      }
      const sql = format(
        "DELETE FROM public.%I %s RETURNING *",
        table,
        whereClause,
      );
      const result = await pool.query(sql, values);
      return res.json({ data: result.rows, error: null });
    }

    // Select
    let sql = format("SELECT * FROM public.%I %s", table, whereClause);
    if (order) {
      sql += format(
        " ORDER BY %I %s",
        order.column,
        order.ascending ? "ASC" : "DESC",
      );
    }

    const result = await pool.query(sql, values);
    const filteredData = result.rows;

    if (single) {
      return res.json({
        data: filteredData.length > 0 ? filteredData[0] : null,
        error: null,
      });
    }

    res.json({ data: filteredData, error: null });
  } catch (error) {
    console.error("Query Error:", error);
    res.status(500).json({ error: { message: error.message } });
  }
});

// --- DIGITAL TWIN API MOCKS ---
app.get("/api/ollama/tags", async (req, res) => {
  try {
    // nosemgrep: typescript.react.security.react-insecure-request.react-insecure-request
    const response = await fetch("http://127.0.0.1:11434/api/tags");
    const data = await response.json();
    res.json(data);
  } catch (err) {
    res.json({ models: [{ name: "harshith-twin (Offline Mode)" }] });
  }
});

app.get("/api/ceo-twin/chats", async (req, res) => {
  const { userId } = req.query;
  try {
    const { rows } = await pool.query(
      "SELECT * FROM ai_chats WHERE user_id = $1 ORDER BY date DESC",
      [userId],
    );
    const chats = rows.map((r) => ({
      ...r,
      messages: JSON.parse(r.messages || "[]"),
    }));
    res.json(chats);
  } catch (err) {
    console.error(err);
    res.json([]);
  }
});

app.post("/api/ceo-twin/chats", async (req, res) => {
  const { userId, title, messages, chatId } = req.body;
  try {
    if (chatId) {
      await pool.query(
        "UPDATE ai_chats SET messages = $1, title = COALESCE($2, title) WHERE id = $3",
        [JSON.stringify(messages), title || null, chatId],
      );
      const { rows } = await pool.query(
        "SELECT * FROM ai_chats WHERE id = $1",
        [chatId],
      );
      if (rows.length > 0)
        return res.json({
          ...rows[0],
          messages: JSON.parse(rows[0].messages || "[]"),
        });
    }
    const newId = Date.now().toString();
    const dateStr = new Date().toISOString();
    await pool.query(
      "INSERT INTO ai_chats (id, user_id, title, messages, date) VALUES ($1, $2, $3, $4, $5)",
      [newId, userId, title || "New Chat", JSON.stringify(messages), dateStr],
    );
    res.json({
      id: newId,
      userId,
      title: title || "New Chat",
      messages,
      date: dateStr,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/ceo-twin/dashboard", (req, res) => {
  res.json({
    timeline: [
      {
        time: "09:00",
        desc: "Analyzed Q3 Attendance Patterns",
        color: "#10B981",
        iconString: "Brain",
      },
      {
        time: "11:15",
        desc: "Flagged anomalies in Travel Claims",
        color: "#EF4444",
        iconString: "AlertTriangle",
      },
    ],
    behavioralPatterns: [
      {
        category: "Management",
        trait: "Approval Speed",
        value: 92,
        description: "Quickly processes standard requests.",
      },
      {
        category: "Risk",
        trait: "Anomaly Detection",
        value: 85,
        description: "Accurate flagging of irregular attendance.",
      },
    ],
    memoryNodes: [
      {
        id: "1",
        x: 50,
        y: 50,
        r: 10,
        label: "Core",
        color: "#7C3AED",
        weight: 1,
      },
      {
        id: "2",
        x: 30,
        y: 30,
        r: 6,
        label: "Payroll",
        color: "#10B981",
        weight: 0.8,
      },
      {
        id: "3",
        x: 70,
        y: 30,
        r: 6,
        label: "Leaves",
        color: "#3B82F6",
        weight: 0.7,
      },
    ],
    memoryEdges: [
      { from: "1", to: "2" },
      { from: "1", to: "3" },
    ],
  });
});
app.post("/api/ceo-twin/query", async (req, res) => {
  const { prompt, userRole, userId, model } = req.body;
  try {
    const pCountRes = await pool.query("SELECT count(*) FROM public.profiles");
    const profileCount = pCountRes.rows[0].count;

    const today = new Date().toISOString().split("T")[0];
    const presentRes = await pool.query(
      "SELECT count(*) FROM public.attendance_sessions WHERE date = $1 AND status = 'Present'",
      [today],
    );
    const presentToday = presentRes.rows[0].count;

    let roleContext = `Company Stats: ${profileCount} employees total. ${presentToday} are present today.`;

    // Extract userName from email/userId
    const userName = userId
      ? userId.split("@")[0].charAt(0).toUpperCase() +
        userId.split("@")[0].slice(1)
      : "Admin";
    const formattedPrefix = `(${userRole || "Employee"}{${userName}})`;

    const aiPrompt = `
You are the Aetheria Digital Twin inside an HR platform. The user is a [${userRole || "Employee"}]. 
Answer concisely based on their role and this real-time database context: [${roleContext}]. 
RULES:
1. ALWAYS start your response with exactly this prefix: ${formattedPrefix}
2. If you do not know the answer or the question requires human intervention, output EXACTLY the phrase "[FLAG_QUESTION]" and nothing else.
User says: ${prompt}`;

    let ollamaData = {
      response: `${formattedPrefix} Hello! I am running in Offline Mode because the Ollama AI engine is not running on your machine. I cannot process this query right now.`,
    };
    try {
      // nosemgrep: typescript.react.security.react-insecure-request.react-insecure-request
      const ollamaRes = await fetch("http://127.0.0.1:11434/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: model || "harshith-twin",
          prompt: aiPrompt,
          stream: false,
        }),
      });
      if (ollamaRes.ok) {
        ollamaData = await ollamaRes.json();
      }
    } catch (e) {
      console.log("Ollama is offline. Serving fallback response.");
    }

    let responseText = ollamaData.response;

    if (responseText.includes("[FLAG_QUESTION]")) {
      await pool.query(
        "INSERT INTO twin_flagged_questions (user_id, user_role, question) VALUES ($1, $2, $3)",
        [userId, userRole, prompt],
      );
      responseText = `${formattedPrefix} I'm not sure about that. I have flagged this question for my physical counterpart to review.`;
    } else if (!responseText.startsWith(formattedPrefix)) {
      // Force prefix if AI forgot
      responseText = `${formattedPrefix} ${responseText}`;
    }

    res.json({ response: responseText });
  } catch (err) {
    console.error("Digital Twin error:", err);
    res.json({
      response: `I'm currently unable to reach my core logic center. Please ensure Ollama is running with the '${model || "harshith-twin"}' model.`,
    });
  }
});

app.get("/api/ceo-twin/flagged", async (req, res) => {
  try {
    const q = await pool.query(
      "SELECT * FROM twin_flagged_questions ORDER BY created_at DESC LIMIT 10",
    );
    res.json(q.rows);
  } catch (err) {
    res.json([]);
  }
});

app.get("/api/ceo-twin/schedule", async (req, res) => {
  const { userId } = req.query;
  try {
    const userName = userId
      ? userId.split("@")[0].charAt(0).toUpperCase() +
        userId.split("@")[0].slice(1)
      : "Admin";
    const tasksRes = await pool.query(
      "SELECT * FROM tasks WHERE status != 'Completed' AND (assigned_to = $1 OR assigned_to = $2) ORDER BY due_date ASC",
      [userId, userName],
    );

    const schedule = [];
    if (tasksRes.rows.length === 0) {
      schedule.push({
        time: "09:00 AM",
        title: "Daily Standup & Sync",
        type: "meeting",
      });
      schedule.push({
        time: "11:00 AM",
        title: "Open Office Hours",
        type: "meeting",
      });
    } else {
      const times = ["09:00 AM", "10:30 AM", "01:00 PM", "03:30 PM"];
      tasksRes.rows.slice(0, 4).forEach((t, idx) => {
        schedule.push({
          time: times[idx],
          title: `Work on: ${t.title}`,
          type: "task",
        });
      });
    }
    res.json(schedule);
  } catch (err) {
    res.json([]);
  }
});

app.get("/api/ceo-twin/finance", async (req, res) => {
  try {
    const anomalies = [];

    // Check for high claims
    const claimsRes = await pool.query(
      "SELECT * FROM claims WHERE amount > 1000 ORDER BY amount DESC LIMIT 2",
    );
    claimsRes.rows.forEach((c, idx) => {
      anomalies.push({
        id: `c-${idx}`,
        type: "Expense",
        desc: `High ${c.purpose || "expense"} claim of $${c.amount} from ${c.employee_name || c.user_id}`,
        severity: c.amount > 2000 ? "High" : "Medium",
      });
    });

    // Check for high overtime/bonus
    const payrollRes = await pool.query(
      "SELECT * FROM payroll_adjustments WHERE bonus > 500 ORDER BY bonus DESC LIMIT 1",
    );
    payrollRes.rows.forEach((p, idx) => {
      anomalies.push({
        id: `p-${idx}`,
        type: "Payroll",
        desc: `Unusual bonus/overtime of $${p.bonus} for user ${p.user_id}`,
        severity: "Medium",
      });
    });

    if (anomalies.length === 0) {
      anomalies.push({
        id: "none",
        type: "System",
        desc: "No significant financial anomalies detected today.",
        severity: "Low",
      });
    }

    res.json(anomalies);
  } catch (err) {
    res.json([]);
  }
});

  // --- CLOUD LICENSING VERIFICATION ---
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

  // API Endpoint to send emails directly from the UI
  app.post("/api/mail/send", async (req, res) => {
    try {
      const { to, subject, text, html, attachments, tenant_id } = req.body;
      if (!to || !subject || !tenant_id) {
        return res
          .status(400)
          .json({
            success: false,
            error: "Missing required fields (to, subject, tenant_id)",
          });
      }
      await sendEmail({ to, subject, text, html, attachments, tenant_id });
      res.json({ success: true, message: "Email sent successfully" });
    } catch (error) {
      console.error("API Mail Send Error:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Statically serve the frontend
  app.post("/api/recruitment/linkedin/post", async (req, res) => {
    const { title, description, tenant_id } = req.body;

    if (!tenant_id) {
      return res
        .status(400)
        .json({ success: false, error: "tenant_id is required" });
    }

    const token = await getValidAccessToken(tenant_id, "linkedin");

    if (!token) {
      return res
        .status(401)
        .json({
          success: false,
          error: "LinkedIn account not connected or token expired.",
        });
    }

    // Try to dynamically fetch the user's URN from LinkedIn via the access token
    let urn = process.env.LINKEDIN_PERSON_URN;
    try {
      const meRes = await fetch("https://api.linkedin.com/v2/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (meRes.ok) {
        const meData = await meRes.json();
        urn = `urn:li:person:${meData.id}`;
      }
    } catch (e) {
      console.warn("Failed to fetch LinkedIn profile dynamically", e);
    }

    if (!urn) {
      return res
        .status(400)
        .json({
          success: false,
          error:
            "Could not determine LinkedIn URN. Please configure LINKEDIN_PERSON_URN or grant correct OAuth scopes.",
        });
    }

    try {
      const response = await fetch("https://api.linkedin.com/v2/ugcPosts", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          "X-Restli-Protocol-Version": "2.0.0",
        },
        body: JSON.stringify({
          author: urn,
          lifecycleState: "PUBLISHED",
          specificContent: {
            "com.linkedin.ugc.ShareContent": {
              shareCommentary: { text: `${title}\n\n${description}` },
              shareMediaCategory: "NONE",
            },
          },
          visibility: { "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC" },
        }),
      });

      if (response.ok) {
        const data = await response.json();
        res.json({
          success: true,
          url: `https://www.linkedin.com/feed/update/${data.id}`,
          message: "Successfully posted to LinkedIn",
        });
      } else {
        const errText = await response.text();
        res.status(500).json({ success: false, error: errText });
      }
    } catch (e) {
      res.status(500).json({ success: false, error: e.message });
    }
  });

  app.use(express.static(path.join(__dirname, "dist")));

  // Wildcard route for React Router (must be after all API routes and static files)
  app.use((req, res, next) => {
    if (req.method === "GET" && !req.path.startsWith("/api")) {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    } else {
      next();
    }
  });

  // Mobile App Notification Polling Endpoints
  app.get("/api/notifications/pending/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const { rows } = await pool.query(
        "SELECT * FROM notifications WHERE user_id = $1 AND is_read = 0 ORDER BY created_at DESC",
        [userId]
      );
      res.json(rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/notifications/mark-read/:notificationId", async (req, res) => {
    try {
      const { notificationId } = req.params;
      await pool.query("UPDATE notifications SET is_read = 1 WHERE id = $1", [notificationId]);
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/attendance/alert", async (req, res) => {
    try {
      const { userId, type, message, location } = req.body;
      let actual_user_id = userId;
      if (userId && userId.includes('@')) {
        const { rows: profileRows } = await pool.query("SELECT id FROM profiles WHERE email = $1", [userId]);
        if (profileRows.length > 0) actual_user_id = profileRows[0].id;
      }
      const alertId = "notif_" + Date.now() + Math.floor(Math.random() * 1000);
      await pool.query(
        "INSERT INTO notifications (id, user_id, type, title, message, is_read, created_at) VALUES ($1, $2, $3, $4, $5, 0, CURRENT_TIMESTAMP)",
        [alertId, 'admin', type || 'Alert', 'Critical Alert', message || 'Mock Location or GPS disabled detected!']
      );
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  async function verifyLicenseAndStart() {
    const PORT = 3001;
    try {
      const httpsOptions = {
        key: fsSync.readFileSync(
          path.join(
            __dirname,
            "../digital twin/portal/certificates/localhost-key.pem",
          ),
        ),
        cert: fsSync.readFileSync(
          path.join(
            __dirname,
            "../digital twin/portal/certificates/localhost.pem",
          ),
        ),
      };
      const server = https.createServer(httpsOptions, app);
      io = new SocketIOServer(server, { cors: { origin: "*" } });
      
      io.on("connection", (socket) => {
        console.log("New mobile device connected via WebSocket:", socket.id);
        socket.on("disconnect", () => console.log("Device disconnected:", socket.id));
      });

      server.listen(PORT, "0.0.0.0", () => {
        console.log(
          `Aetheria OS HR Backend Service running securely on https://localhost:${PORT}`,
        );
      });
    } catch (err) {
      console.warn("Local HTTPS certificates not found. Falling back to HTTP.");
      const server = http.createServer(app);
      io = new SocketIOServer(server, { cors: { origin: "*" } });
      
      io.on("connection", (socket) => {
        console.log("New mobile device connected via WebSocket:", socket.id);
        socket.on("disconnect", () => console.log("Device disconnected:", socket.id));
      });

      server.listen(PORT, "0.0.0.0", () => {
        console.log(
          `Aetheria OS HR Backend Service running on http://localhost:${PORT}`,
        );
      });
    }
  }

  if (!process.env.VERCEL) {
    verifyLicenseAndStart();

    // Offline Tracker Cron Job (Every 5 minutes)
    setInterval(
      async () => {
        try {
          const { rows: users } = await pool.query(
            "SELECT * FROM attendance_sessions WHERE status = 'Present'",
          );
          const { rows: locations } = await pool.query(
            "SELECT * FROM tracker_location_logs",
          );

          const now = Date.now();
          for (const u of users) {
            // Find latest location log for this session
            const userLogs = locations
              .filter((l) => l.session_id === u.id)
              .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
            if (userLogs.length > 0) {
              const lastLog = userLogs[0];
              if (now - new Date(lastLog.timestamp).getTime() > 15 * 60 * 1000) {
                // Find admins
                const { rows: admins } = await pool.query(
                  "SELECT email FROM profiles WHERE role IN ('Super Admin', 'Admin', 'Master Admin')",
                );
                for (const admin of admins) {
                  // Verify we haven't already sent a notification for this recently
                  const { rows: recentNotifs } = await pool.query(
                    "SELECT * FROM notifications WHERE user_id = $1 AND title = 'Device Offline' AND message LIKE $2 AND created_at > NOW() - INTERVAL '30 minutes'",
                    [admin.email, `%${u.email}%`],
                  );
                  if (recentNotifs.length === 0) {
                    const crypto = require("crypto");
                    await pool.query(
                      "INSERT INTO notifications (id, user_id, type, title, message, is_read, created_at) VALUES ($1, $2, 'System', 'Device Offline', $3, false, CURRENT_TIMESTAMP)",
                      [
                        crypto.randomUUID(),
                        admin.email,
                        `User ${u.email} has gone offline or stopped sharing location for 15+ minutes.`,
                      ],
                    );
                  }
                }
              }
            }
          }
        } catch (err) {
          console.error("Offline tracker error:", err);
        }
      },
      5 * 60 * 1000,
    );
  }

  export default app;