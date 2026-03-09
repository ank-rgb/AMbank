
// const nodemailer = require('nodemailer');
// // Create a transporter using Gmail and OAuth2 authentication i.e connect to google smtp server using nodemailer and OAuth2 credentials from environment variables
// const transporter = nodemailer.createTransport({
//   service: 'gmail',
//   auth: {
//     type: 'OAuth2',
//     user: process.env.EMAIL_USER,
//     clientId: process.env.CLIENT_ID,
//     clientSecret: process.env.CLIENT_SECRET,
//     refreshToken: process.env.REFRESH_TOKEN,
//   },
// });

// // Verify the connection configuration
// transporter.verify((error, success) => {
//   if (error) {
//     console.error('Error connecting to email server:', error);
//   } else {
//     console.log('Email server is ready to send messages');
//   }
// });

// // Function to send email
// const sendEmail = async (to, subject, text, html) => {
//   try {
//     const info = await transporter.sendMail({
//       from: `"Backend Ledger" <${process.env.EMAIL_USER}>`, // sender address
//       to, // list of receivers
//       subject, // Subject line
//       text, // plain text body
//       html, // html body
//     });

//     console.log('Message sent: %s', info.messageId);
//     console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
//   } catch (error) {
//      console.error('Full error:', error);
//   }
// };


// async function sendRegistrationEmail(userEmail,name){
//     const subject = 'Welcome to Backend Ledger!';   
//     const text = `Hi ${name},\n\nThank you for registering with Backend Ledger! We're excited to have you on board.\n\nBest regards,\nThe Backend Ledger Team`;
//     const html = `<p>Hi ${name},</p><p>Thank you for registering with Backend Ledger! We're excited to have you on board.</p><p>Best regards,<br>The Backend Ledger Team</p>`;
//     await sendEmail(userEmail, subject, text, html);
// }

// async function sendTransactionEmail(userEmail, name, amount, fromAccount, toAccount, status){
//     const subject = `Transaction ${status} in Backend Ledger`;
//     const text = `Hi ${name},\n\nYour transaction of amount ${amount} from account ${fromAccount} to account ${toAccount} has been ${status}.\n\nBest regards,\nThe Backend Ledger Team`;
//     const html = `<p>Hi ${name},</p><p>Your transaction of amount <b>${amount}</b> from account <b>${fromAccount}</b> to account <b>${toAccount}</b> has been <b>${status}</b>.</p><p>Best regards,<br>The Backend Ledger Team</p>`;
//     await sendEmail(userEmail, subject, text, html);
// }

// async function sendtransactionfailedEmail(userEmail, name, amount, fromAccount, toAccount){
//     const subject = `Transaction Failed in Backend Ledger`;
//     const text = `Hi ${name},\n\nYour transaction of amount ${amount} from account ${fromAccount} to account ${toAccount} has failed due to insufficient balance.\n\nBest regards,\nThe Backend Ledger Team`;
//     const html = `<p>Hi ${name},</p><p>Your transaction of amount <b>${amount}</b> from account <b>${fromAccount}</b> to account <b>${toAccount}</b> has failed due to insufficient balance.</p><p>Best regards,<br>The Backend Ledger Team</p>`;
//     await sendEmail(userEmail, subject, text, html);
// }

// module.exports = { sendRegistrationEmail, sendTransactionEmail, sendtransactionfailedEmail };

// console.log("Exported:",{ sendRegistrationEmail, sendTransactionEmail, sendtransactionfailedEmail } );// to fix bug

const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    type: 'OAuth2',
    user: process.env.EMAIL_USER,
    clientId: process.env.CLIENT_ID,
    clientSecret: process.env.CLIENT_SECRET,
    refreshToken: process.env.REFRESH_TOKEN,
  },
});

transporter.verify((error, success) => {
  if (error) {
    console.error('Error connecting to email server:', error);
  } else {
    console.log('Email server is ready to send messages');
  }
});

const sendEmail = async (to, subject, text, html) => {
  try {
    const info = await transporter.sendMail({
      from: `"AMbank" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text,
      html,
    });
    console.log('Email sent:', info.messageId);
  } catch (error) {
    console.error('Email error:', error);
  }
};

// ─── SHARED LAYOUT WRAPPER ────────────────────────────────────────────────────
const emailWrapper = (content) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>AMbank</title>
</head>
<body style="margin:0;padding:0;background:#0f172a;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0f172a;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">

          <!-- HEADER -->
          <tr>
            <td align="center" style="padding-bottom:32px;">
              <table cellpadding="0" cellspacing="0">
                <tr>
                  <td style="
                    background:linear-gradient(135deg,#1d4ed8,#0ea5e9);
                    border-radius:16px;
                    padding:12px 28px;
                    text-align:center;
                  ">
                    <span style="color:white;font-size:22px;font-weight:800;letter-spacing:-0.5px;">
                      AM<span style="color:#bae6fd;">bank</span>
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- CARD -->
          <tr>
            <td style="
              background:#1e293b;
              border-radius:20px;
              border:1px solid rgba(255,255,255,0.07);
              overflow:hidden;
            ">
              ${content}
            </td>
          </tr>

          <!-- FOOTER -->
          <tr>
            <td align="center" style="padding-top:28px;">
              <p style="color:#334155;font-size:12px;margin:0 0 6px;">
                This is an automated message from AMbank. Please do not reply to this email.
              </p>
              <p style="color:#1e3a5f;font-size:11px;margin:0;">
                © ${new Date().getFullYear()} AMbank. All rights reserved.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

// ─── REGISTRATION EMAIL ───────────────────────────────────────────────────────
async function sendRegistrationEmail(userEmail, name) {
  const subject = '🎉 Welcome to AMbank — Your Account is Ready';
  const text = `Hi ${name}, Welcome to AMbank! Your account has been created successfully. You can now send and receive money securely. — The AMbank Team`;

  const html = emailWrapper(`
    <!-- TOP ACCENT BAR -->
    <tr style="display:block;">
      <td style="
        display:block;
        height:4px;
        background:linear-gradient(90deg,#1d4ed8,#0ea5e9,#38bdf8);
      "></td>
    </tr>

    <!-- HERO ICON -->
    <tr>
      <td align="center" style="padding:44px 48px 0;">
        <div style="
          width:64px;height:64px;
          background:linear-gradient(135deg,#1d4ed8,#0ea5e9);
          border-radius:50%;
          display:inline-flex;align-items:center;justify-content:center;
          font-size:28px;
          margin-bottom:0;
        ">🎉</div>
      </td>
    </tr>

    <!-- TITLE -->
    <tr>
      <td align="center" style="padding:24px 48px 0;">
        <h1 style="color:#f1f5f9;font-size:26px;font-weight:800;margin:0;letter-spacing:-0.5px;">
          Welcome to AMbank!
        </h1>
        <p style="color:#64748b;font-size:15px;margin:10px 0 0;">
          Your account is active and ready to use.
        </p>
      </td>
    </tr>

    <!-- GREETING -->
    <tr>
      <td style="padding:32px 48px 0;">
        <p style="color:#94a3b8;font-size:15px;line-height:1.7;margin:0;">
          Hi <strong style="color:#e2e8f0;">${name}</strong>,
        </p>
        <p style="color:#94a3b8;font-size:15px;line-height:1.7;margin:12px 0 0;">
          Thank you for joining AMbank. Your account has been created successfully and
          you're all set to start banking securely.
        </p>
      </td>
    </tr>

    <!-- FEATURES -->
    <tr>
      <td style="padding:32px 48px 0;">
        <table width="100%" cellpadding="0" cellspacing="0" style="
          background:#0f172a;
          border-radius:14px;
          border:1px solid rgba(255,255,255,0.06);
          overflow:hidden;
        ">
          ${[
            ['💸', 'Send Money',    'Transfer funds instantly to any AMbank account'],
            ['📊', 'Track History', 'Monitor all your transactions in real-time'],
            ['🔒', 'Stay Secure',   'Your funds are protected with bank-grade security'],
          ].map(([icon, title, desc]) => `
          <tr>
            <td style="padding:18px 24px;border-bottom:1px solid rgba(255,255,255,0.05);">
              <table cellpadding="0" cellspacing="0">
                <tr>
                  <td style="width:44px;vertical-align:middle;">
                    <span style="font-size:22px;">${icon}</span>
                  </td>
                  <td style="padding-left:14px;vertical-align:middle;">
                    <p style="color:#e2e8f0;font-size:14px;font-weight:700;margin:0 0 2px;">${title}</p>
                    <p style="color:#64748b;font-size:13px;margin:0;">${desc}</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>`).join('')}
        </table>
      </td>
    </tr>

    <!-- CLOSING -->
    <tr>
      <td style="padding:32px 48px 40px;">
        <p style="color:#94a3b8;font-size:15px;line-height:1.7;margin:0 0 6px;">
          If you have any questions, our support team is here to help.
        </p>
        <p style="color:#64748b;font-size:14px;margin:0;">
          — The AMbank Team
        </p>
      </td>
    </tr>
  `);

  await sendEmail(userEmail, subject, text, html);
}

// ─── TRANSACTION SUCCESS EMAIL ────────────────────────────────────────────────
async function sendTransactionEmail(userEmail, name, amount, fromAccount, toAccount, status) {
  // Determine if this user is the sender (debit) or receiver (credit)
  // We pass direction explicitly; if not provided, we show both accounts
  const isDebit = true; // sender always receives this email via this call

  const formattedAmount = new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', maximumFractionDigits: 2
  }).format(amount);

  const subject = `✅ Transaction ${status.charAt(0).toUpperCase() + status.slice(1)} — ${formattedAmount} Debited`;
  const text = `Hi ${name}, Your transaction of ${formattedAmount} has been ${status}. Amount debited from your account. Transaction: ${fromAccount} → ${toAccount}. — AMbank`;

  const html = emailWrapper(`
    <!-- TOP ACCENT BAR -->
    <tr style="display:block;">
      <td style="display:block;height:4px;background:linear-gradient(90deg,#059669,#34d399,#6ee7b7);"></td>
    </tr>

    <!-- HERO -->
    <tr>
      <td align="center" style="padding:44px 48px 0;">
        <div style="
          width:64px;height:64px;
          background:linear-gradient(135deg,#059669,#34d399);
          border-radius:50%;
          display:inline-flex;align-items:center;justify-content:center;
          font-size:28px;
        ">✅</div>
      </td>
    </tr>

    <tr>
      <td align="center" style="padding:24px 48px 0;">
        <h1 style="color:#f1f5f9;font-size:26px;font-weight:800;margin:0;letter-spacing:-0.5px;">
          Transaction Successful
        </h1>
        <p style="color:#64748b;font-size:15px;margin:10px 0 0;">
          Your payment has been processed successfully.
        </p>
      </td>
    </tr>

    <!-- GREETING -->
    <tr>
      <td style="padding:28px 48px 0;">
        <p style="color:#94a3b8;font-size:15px;line-height:1.7;margin:0;">
          Hi <strong style="color:#e2e8f0;">${name}</strong>,
        </p>
        <p style="color:#94a3b8;font-size:15px;line-height:1.7;margin:10px 0 0;">
          Your transaction has been completed. Here's a summary of the transfer.
        </p>
      </td>
    </tr>

    <!-- AMOUNT HIGHLIGHT -->
    <tr>
      <td style="padding:28px 48px 0;">
        <table width="100%" cellpadding="0" cellspacing="0" style="
          background:linear-gradient(135deg,rgba(5,150,105,0.15),rgba(52,211,153,0.08));
          border:1px solid rgba(52,211,153,0.25);
          border-radius:14px;
          text-align:center;
        ">
          <tr>
            <td style="padding:28px;">
              <p style="color:#6ee7b7;font-size:12px;font-weight:700;letter-spacing:2px;text-transform:uppercase;margin:0 0 8px;">
                💳 AMOUNT DEBITED
              </p>
              <p style="color:#f1f5f9;font-size:36px;font-weight:800;margin:0;letter-spacing:-1px;">
                ${formattedAmount}
              </p>
              <p style="margin:10px 0 0;">
                <span style="
                  background:rgba(52,211,153,0.15);
                  color:#34d399;
                  border:1px solid rgba(52,211,153,0.3);
                  border-radius:20px;
                  padding:4px 14px;
                  font-size:12px;
                  font-weight:700;
                  text-transform:uppercase;
                  letter-spacing:1px;
                ">${status}</span>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- TRANSACTION DETAILS -->
    <tr>
      <td style="padding:24px 48px 0;">
        <table width="100%" cellpadding="0" cellspacing="0" style="
          background:#0f172a;
          border:1px solid rgba(255,255,255,0.06);
          border-radius:14px;
          overflow:hidden;
        ">
          <tr>
            <td colspan="2" style="padding:16px 20px 12px;border-bottom:1px solid rgba(255,255,255,0.05);">
              <p style="color:#475569;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;margin:0;">
                TRANSACTION DETAILS
              </p>
            </td>
          </tr>
          ${[
            ['Type',           '💸 Debit (Money Sent)'],
            ['From Account',   `...${String(fromAccount).slice(-8).toUpperCase()}`],
            ['To Account',     `...${String(toAccount).slice(-8).toUpperCase()}`],
            ['Amount',         formattedAmount],
            ['Status',         status.charAt(0).toUpperCase() + status.slice(1)],
            ['Date & Time',    new Date().toLocaleString('en-IN', { dateStyle: 'long', timeStyle: 'short' })],
          ].map(([label, value], i, arr) => `
          <tr>
            <td style="
              padding:14px 20px;
              color:#64748b;
              font-size:13px;
              font-weight:600;
              width:45%;
              ${i < arr.length - 1 ? 'border-bottom:1px solid rgba(255,255,255,0.04);' : ''}
            ">${label}</td>
            <td style="
              padding:14px 20px;
              color:#e2e8f0;
              font-size:13px;
              font-weight:600;
              text-align:right;
              ${i < arr.length - 1 ? 'border-bottom:1px solid rgba(255,255,255,0.04);' : ''}
            ">${value}</td>
          </tr>`).join('')}
        </table>
      </td>
    </tr>

    <!-- NOTICE -->
    <tr>
      <td style="padding:24px 48px 0;">
        <table width="100%" cellpadding="0" cellspacing="0" style="
          background:rgba(29,78,216,0.08);
          border:1px solid rgba(59,130,246,0.2);
          border-radius:12px;
        ">
          <tr>
            <td style="padding:16px 20px;">
              <p style="color:#93c5fd;font-size:13px;margin:0;line-height:1.6;">
                🔒 <strong>Security Notice:</strong> If you did not authorize this transaction,
                please contact AMbank support immediately.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- CLOSING -->
    <tr>
      <td style="padding:28px 48px 40px;">
        <p style="color:#64748b;font-size:14px;margin:0;">— The AMbank Team</p>
      </td>
    </tr>
  `);

  await sendEmail(userEmail, subject, text, html);
}

// ─── TRANSACTION FAILED EMAIL ─────────────────────────────────────────────────
async function sendtransactionfailedEmail(userEmail, name, amount, fromAccount, toAccount) {
  const formattedAmount = new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', maximumFractionDigits: 2
  }).format(amount);

  const subject = `❌ Transaction Failed — ${formattedAmount} Not Processed`;
  const text = `Hi ${name}, Your transaction of ${formattedAmount} failed. No amount has been debited. Please check your balance and try again. — AMbank`;

  const html = emailWrapper(`
    <!-- TOP ACCENT BAR -->
    <tr style="display:block;">
      <td style="display:block;height:4px;background:linear-gradient(90deg,#dc2626,#f87171,#fca5a5);"></td>
    </tr>

    <!-- HERO -->
    <tr>
      <td align="center" style="padding:44px 48px 0;">
        <div style="
          width:64px;height:64px;
          background:linear-gradient(135deg,#dc2626,#f87171);
          border-radius:50%;
          display:inline-flex;align-items:center;justify-content:center;
          font-size:28px;
        ">❌</div>
      </td>
    </tr>

    <tr>
      <td align="center" style="padding:24px 48px 0;">
        <h1 style="color:#f1f5f9;font-size:26px;font-weight:800;margin:0;letter-spacing:-0.5px;">
          Transaction Failed
        </h1>
        <p style="color:#64748b;font-size:15px;margin:10px 0 0;">
          Your payment could not be processed.
        </p>
      </td>
    </tr>

    <!-- GREETING -->
    <tr>
      <td style="padding:28px 48px 0;">
        <p style="color:#94a3b8;font-size:15px;line-height:1.7;margin:0;">
          Hi <strong style="color:#e2e8f0;">${name}</strong>,
        </p>
        <p style="color:#94a3b8;font-size:15px;line-height:1.7;margin:10px 0 0;">
          Unfortunately your transaction could not be completed.
          <strong style="color:#fca5a5;">No amount has been debited</strong> from your account.
        </p>
      </td>
    </tr>

    <!-- AMOUNT HIGHLIGHT -->
    <tr>
      <td style="padding:28px 48px 0;">
        <table width="100%" cellpadding="0" cellspacing="0" style="
          background:linear-gradient(135deg,rgba(220,38,38,0.12),rgba(248,113,113,0.06));
          border:1px solid rgba(248,113,113,0.25);
          border-radius:14px;
          text-align:center;
        ">
          <tr>
            <td style="padding:28px;">
              <p style="color:#fca5a5;font-size:12px;font-weight:700;letter-spacing:2px;text-transform:uppercase;margin:0 0 8px;">
                ⚠️ AMOUNT NOT DEBITED
              </p>
              <p style="color:#f1f5f9;font-size:36px;font-weight:800;margin:0;letter-spacing:-1px;">
                ${formattedAmount}
              </p>
              <p style="margin:10px 0 0;">
                <span style="
                  background:rgba(248,113,113,0.15);
                  color:#f87171;
                  border:1px solid rgba(248,113,113,0.3);
                  border-radius:20px;
                  padding:4px 14px;
                  font-size:12px;
                  font-weight:700;
                  text-transform:uppercase;
                  letter-spacing:1px;
                ">FAILED</span>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- DETAILS -->
    <tr>
      <td style="padding:24px 48px 0;">
        <table width="100%" cellpadding="0" cellspacing="0" style="
          background:#0f172a;
          border:1px solid rgba(255,255,255,0.06);
          border-radius:14px;
          overflow:hidden;
        ">
          <tr>
            <td colspan="2" style="padding:16px 20px 12px;border-bottom:1px solid rgba(255,255,255,0.05);">
              <p style="color:#475569;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;margin:0;">
                TRANSACTION DETAILS
              </p>
            </td>
          </tr>
          ${[
            ['Type',        '💸 Debit Attempt (Failed)'],
            ['From Account',`...${String(fromAccount).slice(-8).toUpperCase()}`],
            ['To Account',  `...${String(toAccount).slice(-8).toUpperCase()}`],
            ['Amount',      formattedAmount],
            ['Status',      'Failed — Not Processed'],
            ['Date & Time', new Date().toLocaleString('en-IN', { dateStyle: 'long', timeStyle: 'short' })],
          ].map(([label, value], i, arr) => `
          <tr>
            <td style="
              padding:14px 20px;
              color:#64748b;
              font-size:13px;
              font-weight:600;
              width:45%;
              ${i < arr.length - 1 ? 'border-bottom:1px solid rgba(255,255,255,0.04);' : ''}
            ">${label}</td>
            <td style="
              padding:14px 20px;
              color:#e2e8f0;
              font-size:13px;
              font-weight:600;
              text-align:right;
              ${i < arr.length - 1 ? 'border-bottom:1px solid rgba(255,255,255,0.04);' : ''}
            ">${value}</td>
          </tr>`).join('')}
        </table>
      </td>
    </tr>

    <!-- REASONS + NEXT STEPS -->
    <tr>
      <td style="padding:24px 48px 0;">
        <table width="100%" cellpadding="0" cellspacing="0" style="
          background:#0f172a;
          border:1px solid rgba(255,255,255,0.06);
          border-radius:14px;
        ">
          <tr>
            <td style="padding:16px 20px 12px;border-bottom:1px solid rgba(255,255,255,0.05);">
              <p style="color:#475569;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;margin:0;">
                WHAT TO DO NEXT
              </p>
            </td>
          </tr>
          ${[
            ['💰', 'Check your balance',    'Ensure your account has sufficient funds'],
            ['🔑', 'Use a new transaction', 'Generate a fresh idempotency key and retry'],
            ['📞', 'Contact support',       'If the issue persists, reach out to our team'],
          ].map(([icon, title, desc]) => `
          <tr>
            <td style="padding:16px 20px;border-bottom:1px solid rgba(255,255,255,0.04);">
              <table cellpadding="0" cellspacing="0">
                <tr>
                  <td style="width:36px;vertical-align:top;padding-top:2px;font-size:18px;">${icon}</td>
                  <td style="padding-left:12px;">
                    <p style="color:#e2e8f0;font-size:13px;font-weight:700;margin:0 0 3px;">${title}</p>
                    <p style="color:#64748b;font-size:12px;margin:0;">${desc}</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>`).join('')}
        </table>
      </td>
    </tr>

    <!-- CLOSING -->
    <tr>
      <td style="padding:28px 48px 40px;">
        <p style="color:#94a3b8;font-size:14px;line-height:1.7;margin:0 0 8px;">
          We apologize for the inconvenience. Please try again after checking the above.
        </p>
        <p style="color:#64748b;font-size:14px;margin:0;">— The AMbank Team</p>
      </td>
    </tr>
  `);

  await sendEmail(userEmail, subject, text, html);
}

module.exports = { sendRegistrationEmail, sendTransactionEmail, sendtransactionfailedEmail };