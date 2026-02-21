import nodemailer from 'nodemailer';
import 'dotenv/config';


const CONTACT_US_URL = process.env.NEXT_PUBLIC_BASE_URL+'/contact-us';

export const sendWelcomeEmail = async (to, firstName) => {
  const transporter = nodemailer.createTransport({
    service: 'Gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  // Welcome email content
  const mailOptions = {
    from: process.env.EMAIL_USER, // Sender address
    to, // Recipient's email
    replyTo: process.env.EMAIL_USER, // Optional reply-to address
    subject: `Welcome to Diverse Delights, ${firstName}!`, // Subject line
    text: `Hello ${firstName},\n\nWelcome to Diverse Delights, your one-stop shop for all things delightful!\n\nWe are delighted to have you join our community. Explore a wide range of products and enjoy a seamless shopping experience tailored just for you.\n\nGet started here: ${process.env.NEXTAUTH_URL}\n\nIf you have any questions, feel free to contact our support team at support@diversedelights.com.\n\nHappy shopping!\nThe Diverse Delights Team`,
    html: `<p>Hello <strong>${firstName}</strong>,</p>
           <p>Welcome to <strong>Diverse Delights</strong>, your one-stop shop for all things delightful!</p>
           <p>We are delighted to have you join our community. Explore a wide range of products and enjoy a seamless shopping experience tailored just for you.</p>
           <p>Start shopping <a href="${process.env.NEXT_PUBLIC_BASE_URL}/shop">here</a>.</p>
           <p>If you have any questions, visit our <a href="${CONTACT_US_URL}">Contact Us</a> page.</p></p>
           <p>Happy shopping!<br>The Diverse Delights Team</p>`,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Welcome email sent to ${to}`);
  } catch (error) {
    console.error('Error sending welcome email:', error);
    throw new Error('Could not send welcome email');
  }
};
