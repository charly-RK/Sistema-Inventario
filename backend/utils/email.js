const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS, 
  },
});

transporter.verify((err, success) => {
  if (err) {
    console.error("Error con transporter nodemailer:", err);
  } else {
    console.log("Nodemailer listo para enviar correos.");
  }
});

async function enviarCorreo(to, subject, html) {
  try {
    const info = await transporter.sendMail({
      from: `"Soporte - Almacenes Henrry" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });
    console.log("Correo enviado:", info.messageId);
    return true;
  } catch (error) {
    console.error("Error enviando correo:", error);
    return false;
  }
}

module.exports = { enviarCorreo };
