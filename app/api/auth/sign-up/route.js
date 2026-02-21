import dbConnect from '@/utils/dbConnect';
import User from '@/models/User';
import bcrypt from 'bcrypt';
import { sendWelcomeEmail } from '@/utils/sendWelcomeEmail';

export async function POST(req) {
  await dbConnect();

  const { email, contactNumber, firstName, lastName, password } = await req.json();

  // Input validation
  if (!email || !contactNumber || !firstName || !lastName || !password) {
    return new Response(JSON.stringify({ message: 'All fields are required' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return new Response(JSON.stringify({ message: 'User already exists' }), {
      status: 409,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // Hash the password before saving
  const passwordHash = await bcrypt.hash(password, 10);

  const newUser = new User({
    email,
    contactNumber,
    firstName,
    lastName,
    passwordHash,
  });

  try {
    await newUser.save();
    try {
      await sendWelcomeEmail(email, firstName);
    } catch (emailError) {
      console.error('Failed to send email:', emailError);
      return new Response(JSON.stringify({ message: 'Failed to send email' }), { status: 500 });
    }
    return new Response(JSON.stringify({ message: 'User registered successfully' }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error("Error saving user:", error);
    return new Response(JSON.stringify({ message: 'Error registering user' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
