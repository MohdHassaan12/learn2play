const fs = require("fs");
const path = require("path");
const nodemailer = require("nodemailer");

// SMTP settings come from .env. Without them, emails are printed to the console
// so the app (including password reset) still works in local development.
const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM } = process.env;
const isConfigured = Boolean(SMTP_HOST && SMTP_USER && SMTP_PASS);

const transporter = isConfigured
  ? nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT) || 465,
      secure: (Number(SMTP_PORT) || 465) === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    })
  : null;

async function sendMail({ to, subject, html, text }) {
  if (!transporter) {
    console.log(`[email:dev] To: ${to} | Subject: ${subject}\n${text || html}`);
    return { dev: true };
  }
  return transporter.sendMail({
    from: MAIL_FROM || `"Learn2Play" <${SMTP_USER}>`,
    to,
    subject,
    html,
    text,
  });
}

async function SendEmail(email, username) {
  const templatePath = path.join(__dirname, "emailTemplate.html");
  const template = fs.readFileSync(templatePath, "utf8").replace("[Username]", username);
  return sendMail({ to: email, subject: "Welcome to Learn2Play", html: template });
}

async function SendOtpEmail(email, otp) {
  const text = `Your Learn2Play password reset code is ${otp}. It expires in 10 minutes. If you did not ask for this, ignore this email.`;
  return sendMail({
    to: email,
    subject: "Your Learn2Play password reset code",
    text,
    html: `<p>Your Learn2Play password reset code is <b style="font-size:20px">${otp}</b>.</p><p>It expires in 10 minutes. If you did not ask for this, ignore this email.</p>`,
  });
}

module.exports = { SendEmail, SendOtpEmail, sendMail, isConfigured };
