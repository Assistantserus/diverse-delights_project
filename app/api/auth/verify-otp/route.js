import Otp from '@/models/Otp';
import dbConnect from '@/utils/dbConnect';

export async function POST(req) {
  try {
    await dbConnect();
    const { email, otp } = await req.json();

    const otpRecord = await Otp.findOne({ email });

    if (!otpRecord) {
      return new Response(JSON.stringify({ success: false, error: 'OTP not found or expired' }), { status: 400 });
    }

    if (otpRecord.otp.toString() !== otp.toString()) {
      return new Response(JSON.stringify({ success: false, error: 'Invalid OTP' }), { status: 400 });
    }
    
    return new Response(JSON.stringify({ success: true, message: 'OTP verified successfully' }), { status: 200 });
  } catch (error) {
    console.error('Error verifying OTP:', error);
    return new Response(JSON.stringify({ success: false, error: 'Failed to verify OTP' }), { status: 500 });
  }
}
