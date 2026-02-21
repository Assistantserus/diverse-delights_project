// File-1

// app/page.js
"use client";

import Navbar from "../components/Navbar"; // Import the Header component
import Footer from "../components/Footer"; // Import the Footer component
import Link from "next/link";

const products = [
  {
    id: 1,
    name: "Product 1",
    price: "$29.99",
    imageUrl: "/images/product1.jpg",
  },
  {
    id: 2,
    name: "Product 2",
    price: "$49.99",
    imageUrl: "/images/product2.jpg",
  },
  {
    id: 3,
    name: "Product 3",
    price: "$39.99",
    imageUrl: "/images/product3.jpg",
  },
];

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main
        className="flex-grow flex flex-col items-center justify-center bg-cover bg-center h-screen"
        style={{ backgroundImage: "url('/images/hero.jpg')" }}
      >
        <div className="bg-dark bg-opacity-70 p-6 rounded max-w-md mx-auto text-center">
          <h1 className="text-accent text-3xl md:text-4xl font-bold">
            Welcome to DiverseDelights!
          </h1>
          <p className="mt-4 mb-6 text-base md:text-lg text-secondary">
            Your one-stop shop for all things delightful.
          </p>
          <Link
            href="/products"
            className="px-4 py-2 bg-accent text-white rounded hover:bg-secondary"
          >
            Shop Now
          </Link>
        </div>
      </main>

      {/* Products Section */}
      <section className="py-16 bg-light">
        <h2 className="text-3xl font-bold text-center text-accent">Featured Products</h2>
        <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 mt-8">
          {products.map((product) => (
            <div key={product.id} className="bg-white shadow-lg rounded-lg overflow-hidden">
              <img src={product.imageUrl} alt={product.name} className="w-full h-48 object-cover" />
              <div className="p-4">
                <h3 className="text-xl font-semibold text-secondary">{product.name}</h3>
                <p className="text-lg text-accent">{product.price}</p>
                <Link
                  href={`/products/${product.id}`} // Link to product detail page
                  className="mt-4 block text-center px-4 py-2 bg-accent text-white rounded hover:bg-secondary"
                >
                  View Product
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      <Footer /> {/* Use the Footer component */}
    </div>
  );
}


// File-2

// createUser.js

import dotenv from 'dotenv';
dotenv.config();

import dbConnect from './utils/dbConnect.js';
import User from './models/User.js'; // Adjust the path to your User model
import bcrypt from 'bcrypt';

const createUser = async () => {
  console.log('MongoDB URI in createUser.js:', process.env.MONGODB_URI);
  await dbConnect();
  console.log('Connected to MongoDB.');

  try {
    const password = '@JIAAS_sh0p!'; // Replace with the actual password
    const passwordHash = await bcrypt.hash(password, 10); // Hashing the password

    const newUser = new User({
      firstName: 'Irfan', // Replace with actual data
      lastName: 'Ahmad', // Replace with actual data
      email: 'irfan.2kahmad@gmail.com', // Add the email field
      passwordHash: passwordHash,
      contactNumber: '8918612491', // Replace with actual data
      isAdmin: true,
    });

    await newUser.save();
    console.log('User created successfully:', newUser);
  } catch (error) {
    console.error('Error creating user:', error);
  }
};

createUser()
  .then(() => console.log('User creation process completed.'))
  .catch(err => console.error('Error during user creation:', err));


//   File-3

// utils/dbConnect.js

import 'dotenv/config'; // Load environment variables
import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI; // Ensure this is set in your environment variables

let isConnected; // Keep track of the connection state

export default async function dbConnect() {
  if (isConnected) {
    return; // Use existing connection
  }

  try {
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    isConnected = true; // Update connection state
    console.log('MongoDB connected');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    throw new Error('Database connection error');
  }
}


// File-4

// models/User.js
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },
  contactNumber: {
    type: String,
    required: true,
  },
  firstName: {
    type: String,
    required: true,
  },
  lastName: {
    type: String,
    required: true,
  },
  passwordHash: {
    type: String,
    required: true,
  },
  isAdmin: {
    type: Boolean,
    default: false, // New users are not admins by default
  },
  resetPasswordToken: {
    type: String, // Field to store reset token
  },
  resetPasswordExpires: {
    type: Date, // Field to store when the token expires
  },
}, { timestamps: true }); // Automatically adds createdAt and updatedAt fields

const User = mongoose.model('User', userSchema); // Create the model here

export default User; // Ensure you are exporting the User model correctly


// File-5

// app/sign-in/page.js

"use client"; 

import { useState } from 'react'; 
import { useRouter } from 'next/navigation';

export default function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const response = await fetch('/api/auth/sign-in', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json(); // Parse the response
    console.log("Response data:", data); // Log the response data

    if (response.ok) {
      window.location.href = '/'; // Redirect to home or dashboard
    } else {
      setError(data.message); // Set error message if sign-in fails
    }
  };

  const handleForgotPassword = () => {
    router.push('/forgot-password'); // Redirects to the forgot password page
  };

  const handleSignUp = () => {
    router.push('/sign-up'); // Redirects to the sign-up page
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#fff3b0]">
      <form onSubmit={handleSubmit} className="bg-[#e09f3e] p-8 rounded shadow-md w-96">
        <h2 className="text-2xl font-bold text-white mb-4">Sign In</h2>
        {error && <p className="text-red-500 mb-4">{error}</p>}

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="mb-4 w-full p-2 border border-[#335c67] rounded focus:outline-none focus:border-[#9e2a2b]"
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="mb-4 w-full p-2 border border-[#335c67] rounded focus:outline-none focus:border-[#9e2a2b]"
        />
        
        <button
          type="submit"
          className="mt-4 w-full bg-[#335c67] text-white p-2 rounded hover:bg-[#540b0e]"
        >
          Sign In
        </button>
        
        <button
          type="button"
          onClick={handleForgotPassword}
          className="mt-2 text-sm text-[#540b0e] underline hover:text-[#9e2a2b]"
        >
          Forgot Password?
        </button>

        {/* Sign Up Link */}
        <p className="mt-4 text-sm text-center">
          Don't have an account?{' '}
          <button
            type="button"
            onClick={handleSignUp}
            className="text-[#540b0e] underline hover:text-[#9e2a2b]"
          >
            Sign Up
          </button>
        </p>
      </form>
    </div>
  );
}


// File-6

// app/sign-up/page.js

"use client";

import { useState } from 'react';

export default function SignUp() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isAdmin, setIsAdmin] = useState(false); // Checkbox for admin

  const handleSubmit = async (e) => {
    e.preventDefault();
    const response = await fetch('/api/auth/sign-up', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password, isAdmin }),
    });
    if (response.ok) {
      // Handle successful sign-up (e.g., redirect)
    } else {
      // Handle errors
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#fff3b0]">
      <form onSubmit={handleSubmit} className="bg-[#e09f3e] p-8 rounded shadow-md w-96">
        <h2 className="text-2xl font-bold text-white mb-4">Sign Up</h2>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="mb-4 w-full p-2 border border-[#335c67] rounded focus:outline-none focus:border-[#9e2a2b]"
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="mb-4 w-full p-2 border border-[#335c67] rounded focus:outline-none focus:border-[#9e2a2b]"
        />
        <label className="flex items-center mb-4">
          <input
            type="checkbox"
            checked={isAdmin}
            onChange={() => setIsAdmin(!isAdmin)}
            className="mr-2"
          />
          Admin
        </label>
        <button
          type="submit"
          className="mt-4 w-full bg-[#335c67] text-white p-2 rounded hover:bg-[#540b0e]"
        >
          Sign Up
        </button>
      </form>
    </div>
  );
}


// File-7

// app/forgot-password/page.js

"use client";

import { useState } from 'react';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const handleReset = async (e) => {
    e.preventDefault();
    
    const response = await fetch('/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });

    if (response.ok) {
      setMessage('If an account with that email exists, a reset link has been sent.');
    } else {
      const data = await response.json();
      setMessage(data.message || 'An error occurred. Please try again.');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#fff3b0]">
      <form onSubmit={handleReset} className="bg-[#e09f3e] p-8 rounded shadow-md w-96">
        <h2 className="text-2xl font-bold text-white mb-4">Forgot Password</h2>
        <p className="text-sm text-white mb-4">Enter your email to receive a reset link.</p>
        
        {message && <p className="text-indigo-950 mb-4">{message}</p>}

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="mb-4 w-full p-2 border border-[#335c67] rounded focus:outline-none focus:border-[#9e2a2b]"
        />
        
        <button
          type="submit"
          className="w-full bg-[#335c67] text-white p-2 rounded hover:bg-[#540b0e]"
        >
          Send Reset Link
        </button>
      </form>
    </div>
  );
}


// File-8

// app/reset-password/page.js

"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSearchParams } from 'next/navigation';

export default function ResetPassword() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [token, setToken] = useState(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    // Retrieve token from search parameters
    const tokenFromParams = searchParams.get('token');
    if (tokenFromParams) {
      setToken(tokenFromParams);
    }
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    const response = await fetch('/api/auth/reset-password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ token, password }),
    });

    if (response.ok) {
      setMessage('Password successfully reset. Redirecting to login...');
      setTimeout(() => {
        router.push('/sign-in');
      }, 2000);
    } else {
      const data = await response.json();
      setError(data.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#fff3b0]">
      <form onSubmit={handleSubmit} className="bg-[#e09f3e] p-8 rounded shadow-md w-96">
        <h2 className="text-2xl font-bold text-white mb-4">Reset Password</h2>
        {error && <p className="text-red-500 mb-4">{error}</p>}
        {message && <p className="text-green-500 mb-4">{message}</p>}
        <input
          type="password"
          placeholder="New Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="mb-4 w-full p-2 border border-[#335c67] rounded focus:outline-none focus:border-[#9e2a2b]"
        />
        <input
          type="password"
          placeholder="Confirm New Password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          className="mb-4 w-full p-2 border border-[#335c67] rounded focus:outline-none focus:border-[#9e2a2b]"
        />
        <button
          type="submit"
          className="mt-4 w-full bg-[#335c67] text-white p-2 rounded hover:bg-[#540b0e]"
          disabled={!token} // Disable the button until the token is set
        >
          Reset Password
        </button>
      </form>
    </div>
  );
}


// File-9

// app/api/auth/[...nextauth]/route.js

import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials"; // Import CredentialsProvider correctly
import User from '@/models/User'; // Adjust path as necessary
import dbConnect from '@/utils/dbConnect'; // Utility function to connect to MongoDB
import bcrypt from 'bcrypt';

const authOptions = {
  providers: [
    CredentialsProvider({
      async authorize(credentials) {
        await dbConnect(); // Connect to the database

        const user = await User.findOne({ email: credentials.email });
        if (!user) {
          throw new Error('No user found');
        }

        const isMatch = await bcrypt.compare(credentials.password, user.password);
        if (!isMatch) {
          throw new Error('Invalid password');
        }

        return { id: user._id, email: user.email }; // Return user object
      },
    }),
  ],
  session: {
    jwt: true,
  },
  pages: {
    signIn: '/sign-in', // Custom sign-in page
    // Add other pages if needed
  },
  callbacks: {
    async jwt(token, user) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    async session(session, token) {
      session.user.id = token.id; // Attach user Id to session
      return session;
    },
  },
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST }; // Export handler for GET and POST methods


// File-10

// app/api/auth/forgot-password/route.js

import dbConnect from '@/utils/dbConnect';
import User from '@/models/User';
import { sendResetEmail } from '@/utils/sendResetOtpEmail';
import crypto from 'crypto'; // Import crypto module

export async function POST(request) {
  try {
    const { email } = await request.json();
    console.log("Received email:", email);

    await dbConnect();
    const user = await User.findOne({ email });

    if (!user) {
      return new Response(JSON.stringify({ message: 'User not found' }), { status: 404 });
    }

    // Generate a secure reset token
    const resetToken = crypto.randomBytes(32).toString('hex'); // 64 characters long token
    const resetURL = `${process.env.NEXT_PUBLIC_BASE_URL}/reset-password?token=${resetToken}`;

    console.log("Reset URL:", resetURL);

    // Save the reset token and expiration date in the user record
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = Date.now() + 3600000; // Token expires in 1 hour
    await user.save(); // Save changes to the user

    await sendResetEmail(email, resetURL);
    return new Response(JSON.stringify({ message: 'Reset email sent' }), { status: 200 });

  } catch (error) {
    console.error("Error in forgot password handler:", error);
    return new Response(JSON.stringify({ message: 'An error occurred' }), { status: 500 });
  }
}


// File-11

// app/api/auth/reset-password/route.js

import dbConnect from '@/utils/dbConnect';
import User from '@/models/User';
import bcrypt from 'bcrypt'; // Import bcrypt for hashing passwords

export async function POST(request) {
  try {
    const { token, newPassword } = await request.json();
    
    await dbConnect();
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() } // Check if token is still valid
    });

    if (!user) {
      return new Response(JSON.stringify({ message: 'Token is invalid or has expired' }), { status: 400 });
    }

    // Hash the new password
    user.passwordHash = await bcrypt.hash(newPassword, 10);
    user.resetPasswordToken = undefined; // Clear the token
    user.resetPasswordExpires = undefined; // Clear the expiration
    await user.save(); // Save the updated user

    return new Response(JSON.stringify({ message: 'Password has been reset' }), { status: 200 });

  } catch (error) {
    console.error("Error resetting password:", error);
    return new Response(JSON.stringify({ message: 'An error occurred' }), { status: 500 });
  }
}


// File-12

// app/sign-in/page.js

"use client"; 

import { useState } from 'react'; 
import { useRouter } from 'next/navigation';

export default function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const response = await fetch('/api/auth/sign-in', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json(); // Parse the response
    console.log("Response data:", data); // Log the response data

    if (response.ok) {
      window.location.href = '/'; // Redirect to home or dashboard
    } else {
      setError(data.message); // Set error message if sign-in fails
    }
  };

  const handleForgotPassword = () => {
    router.push('/forgot-password'); // Redirects to the forgot password page
  };

  const handleSignUp = () => {
    router.push('/sign-up'); // Redirects to the sign-up page
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#fff3b0]">
      <form onSubmit={handleSubmit} className="bg-[#e09f3e] p-8 rounded shadow-md w-96">
        <h2 className="text-2xl font-bold text-white mb-4">Sign In</h2>
        {error && <p className="text-red-500 mb-4">{error}</p>}

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="mb-4 w-full p-2 border border-[#335c67] rounded focus:outline-none focus:border-[#9e2a2b]"
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="mb-4 w-full p-2 border border-[#335c67] rounded focus:outline-none focus:border-[#9e2a2b]"
        />
        
        <button
          type="submit"
          className="mt-4 w-full bg-[#335c67] text-white p-2 rounded hover:bg-[#540b0e]"
        >
          Sign In
        </button>
        
        <button
          type="button"
          onClick={handleForgotPassword}
          className="mt-2 text-sm text-[#540b0e] underline hover:text-[#9e2a2b]"
        >
          Forgot Password?
        </button>

        {/* Sign Up Link */}
        <p className="mt-4 text-sm text-center">
          Don't have an account?{' '}
          <button
            type="button"
            onClick={handleSignUp}
            className="text-[#540b0e] underline hover:text-[#9e2a2b]"
          >
            Sign Up
          </button>
        </p>
      </form>
    </div>
  );
}


// File-13

// pages/api/auth/sign-up/route.js

import connectToDatabase from '@/utils/dbConnect'; // Adjust the path as necessary
import User from '@/models/User'; // Adjust the path as necessary
import bcrypt from 'bcrypt';

export default async function handler(req, res) {
  if (req.method === 'POST') {
    await connectToDatabase();

    const { email, contactNumber, firstName, lastName, password } = req.body;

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
      res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Error registering user' });
    }
  } else {
    res.setHeader('Allow', ['POST']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
