import dbConnect from '@/utils/dbConnect';
import User from '@/models/User';
import bcrypt from 'bcrypt';

export async function POST(request) {
  try {
    const { email, password } = await request.json();

    await dbConnect();

    // Find user by email
    const user = await User.findOne({ email });

    // Check if user exists
    if (!user) {
      return new Response(JSON.stringify({ message: 'Invalid credentials' }), { status: 401 });
    }

    // Check password (use the hashed password stored in the database)
    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return new Response(JSON.stringify({ message: 'Invalid credentials' }), { status: 401 });
    }

    // Successful sign-in
    return new Response(JSON.stringify({ 
      message: 'Sign-in successful',
      user: { id: user._id, email: user.email, firstName: user.firstName, isAdmin: user.isAdmin } // Return relevant user info
    }), { status: 200 });
  } catch (error) {
    return new Response(JSON.stringify({ message: 'An error occurred' }), { status: 500 });
  }
}
