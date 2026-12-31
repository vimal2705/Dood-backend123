const nodemailer = require("nodemailer");

const sendViaHostingerMailApi = async (options) => {
  const token = String(process.env.EMAIL_MAIL_API_TOKEN || "").trim();
  const mailboxId = String(process.env.EMAIL_MAILBOX_ID || "").trim();
  const displayName = String(process.env.EMAIL_FROM_NAME || "Dood").trim();

  const response = await fetch(
    `https://api.mail.hostinger.com/api/v1/mailboxes/${encodeURIComponent(mailboxId)}/send`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        to: [options.email],
        displayName,
        subject: options.subject,
        html: options.message,
      }),
    }
  );

  if (response.status === 204 || response.ok) {
    return;
  }

  let detail = "";
  try {
    const payload = await response.json();
    detail = payload.error || payload.code || "";
  } catch (_) {
    detail = await response.text();
  }

  throw new Error(detail || `Mail API request failed with status ${response.status}`);
};

const sendViaSmtp = async (options) => {
  const host = String(process.env.EMAIL_HOST || "").trim();
  const port = Number(process.env.EMAIL_PORT || 465);
  const secure =
    process.env.EMAIL_SECURE !== undefined
      ? String(process.env.EMAIL_SECURE).toLowerCase() === "true"
      : port === 465;

  const transportConfig = host
    ? {
        host,
        port,
        secure,
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASSWORD,
        },
      }
    : {
        service: process.env.EMAIL_SERVICE,
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASSWORD,
        },
      };

  const transporter = nodemailer.createTransport(transportConfig);

  await transporter.sendMail({
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
    to: options.email,
    subject: options.subject,
    html: options.message,
  });
};

const sendEmail = async (options) => {
  try {
    const token = String(process.env.EMAIL_MAIL_API_TOKEN || "").trim();
    const mailboxId = String(process.env.EMAIL_MAILBOX_ID || "").trim();

    if (token && mailboxId) {
      await sendViaHostingerMailApi(options);
    } else {
      await sendViaSmtp(options);
    }

    console.log("Email sent successfully");
  } catch (error) {
    console.error("Error sending email:", error);
    throw new Error("Email could not be sent");
  }
};

module.exports = sendEmail;
