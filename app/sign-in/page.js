"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signIn } from "next-auth/react"; // Import signIn from NextAuth
import { useForm } from 'react-hook-form';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function SignIn() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);

  const onSubmit = async (data) => {
    const result = await signIn("credentials", {
      redirect: false, // Prevent redirection to handle it manually
      email: data.email,
      password: data.password,
    });

    if (result?.error) {
      toast.error(result.error || "Sign-in failed!");
    } else {
      toast.success("Sign-in successful!");
      router.push('/');
    }
  };

  const toggleShowPassword = () => {
    setShowPassword((prevState) => !prevState); // Toggle the password visibility
  };

  return (
    <>
      <div className="flex items-center justify-center min-h-screen bg-[#540b0e] bg-opacity-90 py-12 px-4">
        <form onSubmit={handleSubmit(onSubmit)} className="bg-[#fff3b0] p-8 rounded-lg shadow-lg max-w-sm w-full animate-fadeInUp relative">
          <h2 className="text-4xl font-bold text-[#335c67] mb-6 text-center">Sign In</h2>

          <hr className="my-6 border-gray-300" />

          <div className="mb-4">
            <input
              type="email"
              placeholder="Email"
              {...register("email", { required: "Email is required" })}
              className={`input ${errors.email ? 'border-red-500 text-black' : 'border-[#335c67] text-black'} focus:outline-none focus:ring-2 focus:ring-[#9e2a2b] w-full p-2 rounded`}
            />
          </div>
            {errors.email && <p className="text-red-500 text-sm mb-4">{errors.email.message}</p>}

          <div className="mb-4 relative">
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              {...register("password", { required: "Password is required" })}
              className={`input ${errors.password ? 'border-red-500 text-black' : 'border-[#335c67] text-black'} focus:outline-none focus:ring-2 focus:ring-[#9e2a2b] w-full p-2 rounded`}
            />
            <button 
              type="button" 
              onClick={toggleShowPassword} 
              className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-500 transition-transform duration-300 hover:text-[#e09f3e] focus:outline-none"
            >
              <span className="text-xl">
                {showPassword ? '🙈' : '🐵'}
              </span>
            </button>
          </div>
          {errors.password && <p className="text-red-500 text-sm mb-4">{errors.password.message}</p>}

          <button
          type="submit"
          className="mt-6 w-full bg-[#335c67] text-white p-2 rounded-lg hover:bg-[#540b0e] transition-transform duration-300 transform hover:scale-105"
        >
          Sign In
        </button>

          <button
            type="button"
            onClick={() => router.push('/reset-password')}
            className="mt-4 text-sm text-[#e09f3e] underline hover:text-[#9e2a2b] transition-transform duration-300"
          >
            Forgot Password?
          </button>

          <p className="mt-6 text-sm text-center text-black">
            Don&apos;t have an account?{' '}
            <button
              type="button"
              onClick={() => router.push('/sign-up')}
              className="text-[#e09f3e] underline hover:text-[#540b0e] transition-transform duration-300"
            >
              Sign Up
            </button>
          </p>

          <div className="blur-effect"></div>
        </form>
      </div>

      <ToastContainer />
    </>
  );
}
