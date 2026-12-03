const nodemailer = require("nodemailer");

// Create a transporter using SMTP
const transporter = nodemailer.createTransport({
  service: "gmail",
  port: 587,
  secure: false,
  auth: {
    user: process.env.NODEMAILER_EMAIL,
    pass: process.env.NODEMAILER_PASS,
  },
});

async function verificationEmail(email, token) {
  try {
    const info = await transporter.sendMail({
      from: "nabil1000cc@gmail.com",
      to: email,
      subject: "Please Verify Your Email",
      html: `<b>Verify Your Email <a href="http://localhost:5173/verify/${token}">Click here</a></b>`,
    });

    console.log("Message sent: %s", info.messageId);

    console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
  } catch (err) {
    console.error("Error while sending mail:", err);
  }
}

async function forgotPasswordEmail(email, token) {
  try {
    const info = await transporter.sendMail({
      from: "nabil1000cc@gmail.com",
      to: email,
      subject: "Reset Password",
      html: `<b>For resetting password <a href="http://localhost:5173/resetpassword/${token}">Click here</a></b>`,
    });

    console.log("Message sent: %s", info.messageId);

    console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
  } catch (err) {
    console.error("Error while sending mail:", err);
  }
}

async function notifyAdminEmail(email, name) {
  try {
    const info = await transporter.sendMail({
      from: `"Sijan" <${process.env.EMAIL_USER || process.env.NODEMAILER_EMAIL}>`,
      to: email,
      subject: "New Category Approval",
      html: `
        <h3>Hello Admin</h3>
        <p>A new category <b>${name}</b> has been created.</p>
      `,
    });

    console.log("Email sent successfully: ", info.messageId);
    return true;
  } catch (error) {
    console.error("Error sending email: ", error);
    return false;
  }
}

async function subCatAdminEmail(email, name) {
  try {
    const info = await transporter.sendMail({
      from: `"Sijan" <${process.env.EMAIL_USER || process.env.NODEMAILER_EMAIL}>`,
      to: email,
      subject: "New Category Approval",
      html: `
        <h3>Hello Admin</h3>
        <p>A new sub category <b>${name}</b> has been created.</p>
      `,
    });

    console.log("Email sent successfully: ", info.messageId);
    return true;
  } catch (error) {
    console.error("Error sending email: ", error);
    return false;
  }
}

module.exports = {
  verificationEmail,
  forgotPasswordEmail,
  notifyAdminEmail,
  subCatAdminEmail,
};
