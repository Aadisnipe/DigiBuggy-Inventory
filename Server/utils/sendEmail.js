const nodemailer = require("nodemailer");
const { convert } = require("html-to-text");

// Email templates (plain HTML instead of pug)
const templates = {
  Welcome: ({ firstName, url, subject }) => `
    <h2>${subject}</h2>
    <p>Hi ${firstName},</p>
    <p>Welcome! We're glad to have you on board.</p>
    <p><a href="${url}">Get started</a></p>
  `,
  passwordReset: ({ firstName, url, subject }) => `
    <h2>${subject}</h2>
    <p>Hi ${firstName},</p>
    <p>Forgot your password? Click the link below to reset it. It is valid for 10 minutes.</p>
    <p><a href="${url}">Reset your password</a></p>
    <p>If you didn't request this, please ignore this email.</p>
  `,
};

//new Email(user,url).sendWelcome();
class Email {
  constructor(user, url) {
    this.to = user.email;
    this.firstName = user.name.split(" ")[0];
    this.url = url;
    this.from = `Aditya Dev <${process.env.EMAIL_FROM}>`;
  }

  //1) Transporter
  transporter() {
    if (process.env.NODE_ENV === "production") {
      // Sendgrid
      return nodemailer.createTransport({
        service: "Gmail",
        auth: {
          user: process.env.EMAIL_USERNAME,
          pass: process.env.EMAIL_PASSWORD,
        },
      });
    }
    return nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      auth: {
        user: process.env.EMAIL_USER_NAME,
        pass: process.env.EMAIL_PASS_KEY,
      },
    });
  }

  async send(template, subject) {
    //1) Render HTML based on template
    const html = templates[template]({
      firstName: this.firstName,
      url: this.url,
      subject,
    });
    //2)Define Email options
    const mailOptions = {
      from: this.from,
      to: this.to,
      subject,
      html,
      text: convert(html),
    };
    //3) Actually send the email
    await this.transporter().sendMail(mailOptions);
  }

  async sendWelcome() {
    await this.send(
      "Welcome",
      "Welcome to the DigiBuggy Inventory Management Software",
    );
  }

  async sendPasswordReset() {
    await this.send(
      "passwordReset",
      "Your Password Reset Token(Valid for 10 minutes)",
    );
  }
}

// const sendEmail = async (options) => {
//   //1) Transporter
//   const transporter = nodemailer.createTransport({
//     host: process.env.EMAIL_HOST,
//     port: process.env.EMAIL_PORT,
//     auth: {
//       user: process.env.EMAIL_USER_NAME,
//       pass: process.env.EMAIL_PASS_KEY,
//     },
//   });
//   //2) Define the email options
//   const mailOptions = {
//     from: `Aditya Dev <${process.env.EMAIL_FROM}>`,
//     to: options.email,
//     subject: options.subject,
//     text: ,
//   };
//   //3) Actually send the email
//   await transporter.sendMail(mailOptions);
// };
// module.exports = sendEmail;
module.exports = Email;
