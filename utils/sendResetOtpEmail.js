import nodemailer from "nodemailer";
import 'dotenv/config';


const CONTACT_US_URL = process.env.NEXT_PUBLIC_BASE_URL+'/contact-us';

export const sendResetOtpEmail = async (email, otp) => {
  const transporter = nodemailer.createTransport({
    service: "Gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: `Your Reset Password OTP!`,
    text: `Dear user,\n\nYour Password Reset OTP is ${otp}. It is valid for 2 minutes.`,
    html: `<p>Dear user,</p>
           <p>Your Password Reset OTP is ${otp}. It is valid for 2 minutes.</p>
           <p>If you have any questions, visit our <a href="${CONTACT_US_URL}">Contact Us</a> page.</p></p>
           <p>The Diverse Delights Team</p>`,
  };

  return transporter.sendMail(mailOptions);
};
