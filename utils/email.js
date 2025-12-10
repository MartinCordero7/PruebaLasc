const nodemailer = require('nodemailer');

let transporter = null;

async function initTransporter() {
  if (transporter) return transporter;

  // Use environment variables for email config, or default to Ethereal (testing)
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  } else {
    // Use Ethereal for testing (creates temp accounts)
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass
      }
    });
  }

  return transporter;
}

async function sendMail({ to, subject, html, text }) {
  try {
    const trans = await initTransporter();
    const info = await trans.sendMail({
      from: process.env.SMTP_FROM || 'noreply@tatylu.com',
      to,
      subject,
      text: text || subject,
      html
    });
    
    return {
      ok: true,
      messageId: info.messageId,
      preview: nodemailer.getTestMessageUrl(info)
    };
  } catch (err) {
    console.error('Email send error:', err);
    return {
      ok: false,
      error: err.message
    };
  }
}

module.exports = { sendMail };
