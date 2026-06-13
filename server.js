import express from 'express';
import cors from 'cors';
import { createClient } from '@libsql/client';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 3000;

// Security headers middleware
app.use((req, res, next) => {
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use(cors());
app.use(express.json());

// Serve static files from the Vite build directory "dist"
app.use(express.static(path.join(__dirname, 'dist')));

// SQLite / Turso database client configuration
const dbUrl = process.env.TEAM_DB_URL || `file:${process.env.TEAM_DB_PATH || path.join(__dirname, 'local.db')}`;
const dbToken = process.env.TEAM_DB_AUTH_TOKEN || '';

const db = createClient({
  url: dbUrl,
  authToken: dbToken,
});

// Helper for email sending
async function sendNotificationEmail(lead) {
  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = process.env.SMTP_PORT || 587;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const senderEmail = process.env.SENDER_EMAIL || 'leadstream-pro-cafcd06b@ctomail.io';
  const recipientEmail = process.env.RECIPIENT_EMAIL || 'leadstream-pro-cafcd06b@ctomail.io';

  const mailOptions = {
    from: `"LeadStream Pro Notification" <${senderEmail}>`,
    to: recipientEmail,
    subject: `🚨 New Lead Capture Alert: ${lead.name} (${lead.trade})`,
    text: `
🚨 New Lead Captured on LeadStream Pro Website!

Details:
- Name: ${lead.name}
- Email: ${lead.email}
- Phone: ${lead.phone}
- Trade/Category: ${lead.trade}
- Captured At: ${new Date().toISOString()}

Please follow up with this prospect immediately.
`,
    html: `
<div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
  <h2 style="color: #2563EB; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px;">🚨 New Lead Capture Alert</h2>
  <p>A new prospect has submitted the <strong>Get Your First 3 Leads Free</strong> form on the LeadStream Pro website.</p>
  <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
    <tr>
      <td style="padding: 8px; border-bottom: 1px solid #f1f5f9; font-weight: bold;">Name:</td>
      <td style="padding: 8px; border-bottom: 1px solid #f1f5f9;">${lead.name}</td>
    </tr>
    <tr>
      <td style="padding: 8px; border-bottom: 1px solid #f1f5f9; font-weight: bold;">Email:</td>
      <td style="padding: 8px; border-bottom: 1px solid #f1f5f9;"><a href="mailto:${lead.email}">${lead.email}</a></td>
    </tr>
    <tr>
      <td style="padding: 8px; border-bottom: 1px solid #f1f5f9; font-weight: bold;">Phone:</td>
      <td style="padding: 8px; border-bottom: 1px solid #f1f5f9;"><a href="tel:${lead.phone}">${lead.phone}</a></td>
    </tr>
    <tr>
      <td style="padding: 8px; border-bottom: 1px solid #f1f5f9; font-weight: bold;">Trade/Category:</td>
      <td style="padding: 8px; border-bottom: 1px solid #f1f5f9; text-transform: capitalize;">${lead.trade}</td>
    </tr>
  </table>
  <div style="margin-top: 30px; text-align: center; color: #64748b; font-size: 12px;">
    Sent automatically by LeadStream Pro Backend.
  </div>
</div>
`
  };

  if (smtpHost && smtpUser && smtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: parseInt(smtpPort),
        secure: parseInt(smtpPort) === 465,
        auth: {
          user: smtpUser,
          pass: smtpPass
        }
      });

      const info = await transporter.sendMail(mailOptions);
      console.log('Email notification sent successfully via SMTP:', info.messageId);
      return { success: true, method: 'SMTP', id: info.messageId };
    } catch (err) {
      console.error('Failed to send email notification via SMTP, falling back to log:', err);
    }
  }

  // Fallback logging
  console.log('--- EMAIL NOTIFICATION LOG ---');
  console.log(`To: ${recipientEmail}`);
  console.log(`From: ${senderEmail}`);
  console.log(`Subject: ${mailOptions.subject}`);
  console.log(`Body:\n${mailOptions.text}`);
  console.log('------------------------------');
  return { success: true, method: 'Log' };
}

// API endpoint to capture leads
app.post('/api/lead', async (req, res) => {
  const { name, email, phone, trade } = req.body;

  // 1. Validation
  if (!name || typeof name !== 'string' || name.trim() === '') {
    return res.status(400).json({ error: 'Name is required' });
  }
  if (!email || typeof email !== 'string' || !email.includes('@')) {
    return res.status(400).json({ error: 'A valid email address is required' });
  }
  if (!phone || typeof phone !== 'string' || phone.trim() === '') {
    return res.status(400).json({ error: 'Phone number is required' });
  }
  if (!trade || typeof trade !== 'string' || trade.trim() === '') {
    return res.status(400).json({ error: 'Trade/category selection is required' });
  }

  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();
  const cleanPhone = phone.trim();
  const cleanTrade = trade.trim().toLowerCase();

  try {
    // 2. Store lead in Turso SQLite database
    const query = 'INSERT INTO leads (name, email, phone, trade) VALUES (?, ?, ?, ?)';
    await db.execute({
      sql: query,
      args: [cleanName, cleanEmail, cleanPhone, cleanTrade]
    });
    console.log(`Lead stored successfully in database: ${cleanName} (${cleanTrade})`);

    // 3. Send email notification
    const emailResult = await sendNotificationEmail({
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      trade: cleanTrade
    });

    return res.status(201).json({
      message: 'Lead captured successfully!',
      lead: { name: cleanName, email: cleanEmail, phone: cleanPhone, trade: cleanTrade },
      notification: emailResult
    });

  } catch (err) {
    console.error('Database execution error or fallback failed:', err);
    return res.status(500).json({ error: 'Internal server error while storing lead' });
  }
});

// Rewrite route for SPA support to serve index.html for all other routes
app.get('/*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(port, '0.0.0.0', () => {
  console.log(`LeadStream Pro backend listening publicly on http://0.0.0.0:${port}`);
});
