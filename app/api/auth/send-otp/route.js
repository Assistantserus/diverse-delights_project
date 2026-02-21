import Otp from '@/models/Otp';
import dbConnect from '@/utils/dbConnect';
import { sendResetOtpEmail } from '@/utils/sendResetOtpEmail';

export async function POST(req) {
  try {
    await dbConnect();
    const { email } = await req.json();

    if (!email) {
      return new Response(JSON.stringify({ error: 'Email is required' }), { status: 400 });
    }

    // Generate a random 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Save OTP in the database
    const existingOtp = await Otp.findOne({ email });
    if (existingOtp) {
      // Update the existing OTP
      existingOtp.otp = otp;
      existingOtp.createdAt = new Date();
      await existingOtp.save();
    } else {
      // Create a new OTP record
      const newOtp = new Otp({ email, otp });
      await newOtp.save();
    }

    // Send OTP to the user's email
    await sendResetOtpEmail(email, otp);

    return new Response(
      JSON.stringify({ message: 'OTP sent successfully', otp }),
      { status: 200 }
    );
  } catch (error) {
    console.error('Error sending OTP:', error);
    return new Response(JSON.stringify({ error: 'Failed to send OTP' }), { status: 500 });
  }
}
