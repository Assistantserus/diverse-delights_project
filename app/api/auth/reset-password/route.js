import User from '@/models/User';
import dbConnect from '@/utils/dbConnect';
import bcrypt from 'bcrypt';

export async function POST(req) {
  try {
    await dbConnect();
    const { email, newPassword } = await req.json();

    // Validate email and password
    if (!email || !newPassword) {
      return new Response(JSON.stringify({ success: false, error: 'Email and password are required' }), { status: 400 });
    }

    // Check if the user exists
    const user = await User.findOne({ email });
    if (!user) {
      return new Response(JSON.stringify({ success: false, error: 'User not found' }), { status: 404 });
    }

    // Update the user's password
    const passwordHash = await bcrypt.hash(newPassword, 10); // Hashing the password

    user.passwordHash = passwordHash;
    await user.save();

    return new Response(JSON.stringify({ success: true, message: 'Password reset successfully' }), { status: 200 });
  } catch (error) {
    console.error('Error resetting password:', error);
    return new Response(JSON.stringify({ success: false, error: 'Failed to reset password' }), { status: 500 });
  }
}
