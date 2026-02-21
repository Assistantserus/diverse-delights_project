"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { toast, ToastContainer } from 'react-toastify';
import { FaEye as Eye, FaEyeSlash as EyeOff } from 'react-icons/fa';
import 'react-toastify/dist/ReactToastify.css';

export default function SignUp() {
  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const router = useRouter();

  const onSubmit = async (data) => {
    try {
      const response = await fetch('/api/auth/sign-up', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        toast.success("Sign-Up successful!");
        router.push('/sign-in');
      } else {
        const result = await response.json();
        toast.error(result.message || 'Sign-up failed.');
      }
    } catch (error) {
      toast.error("An error occurred. Please try again.");
    }
  };

  const toggleShowPassword = () => setShowPassword(!showPassword);
  const toggleShowConfirmPassword = () => setShowConfirmPassword(!showConfirmPassword);


  return (
    <>
      <div className="flex items-center justify-center min-h-screen bg-[#540b0e] bg-opacity-90 py-12 px-4">
        <form onSubmit={handleSubmit(onSubmit)} className="bg-[#fff3b0] p-8 rounded-lg shadow-lg max-w-sm w-full animate-fadeInUp relative">
          <h2 className="text-4xl font-bold text-[#335c67] mb-6 text-center">Sign Up</h2>

          <hr className="my-6 border-gray-300" />
          <div className="mb-4">
            <input
              type="email"
              placeholder="Email"
              {...register("email", {
                required: "Email is required", pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: 'Invalid email address',
                },
              })}
              className={`input ${errors.email ? 'border-red-500 text-black' : 'border-[#335c67] text-black'} focus:outline-none focus:ring-2 focus:ring-[#9e2a2b] w-full p-2 rounded`}
            />
          </div>
          {errors.email && <p className="text-red-500 text-sm mb-4">{errors.email.message}</p>}
          <div className="mb-4">
            <input
              type="text"
              placeholder="Contact Number"
              {...register("contactNumber", {
                required: "Contact number is required",
                maxLength: { value: 10, message: "Contact number must be 10 digits" },
                pattern: {
                  value: /^[0-9]{10}$/,
                  message: "Contact number must be numeric and 10 digits long",
                },
              })}
              className={`input ${errors.contactNumber ? 'border-red-500 text-black' : 'border-[#335c67] text-black'} focus:outline-none focus:ring-2 focus:ring-[#9e2a2b] w-full p-2 rounded`}
            />
          </div>
          {errors.contactNumber && <p className="text-red-500 text-sm mb-4">{errors.contactNumber.message}</p>}
          <div className="mb-4">

            <input
              type="text"
              placeholder="First Name"
              {...register("firstName", {
                required: "First name is required",
                minLength: { value: 1, message: "First name must be at least 1 character" },
                maxLength: { value: 20, message: "First name cannot exceed 20 characters" },
                pattern: {
                  value: /^[A-Za-z]+$/,
                  message: "First name can only contain alphabets",
                },
              })}
              className={`input ${errors.firstName ? 'border-red-500 text-black' : 'border-[#335c67] text-black'} focus:outline-none focus:ring-2 focus:ring-[#9e2a2b] w-full p-2 rounded`}
            />
          </div>
          {errors.firstName && <p className="text-red-500 text-sm mb-4">{errors.firstName.message}</p>}
          <div className="mb-4">
            <input
              type="text"
              placeholder="Last Name"
              {...register("lastName", {
                required: "Last name is required",
                minLength: { value: 1, message: "Last name must be at least 1 character" },
                maxLength: { value: 20, message: "Last name cannot exceed 20 characters" },
                pattern: {
                  value: /^[A-Za-z]+$/,
                  message: "Last name can only contain alphabets",
                },
              })}
              className={`input ${errors.lastName ? 'border-red-500 text-black' : 'border-[#335c67] text-black'} focus:outline-none focus:ring-2 focus:ring-[#9e2a2b] w-full p-2 rounded`}
            />
          </div>
          {errors.lastName && <p className="text-red-500 text-sm mb-4">{errors.lastName.message}</p>}
          <div className="relative mb-4">
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              {...register("password", {
                required: "Password is required",
                minLength: { value: 8, message: "Password must be at least 8 characters" },
                maxLength: { value: 20, message: "Password cannot exceed 20 characters" },
                pattern: {
                  value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&_.])[A-Za-z\d@$!%*?&_.]{8,}$/,
                  message: "Password must include an uppercase letter, a lowercase letter, a number, and a special character",
                },
              })}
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

          <div className="relative mb-4">
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              placeholder="Confirm Password"
              {...register("confirmPassword", {
                required: "Please confirm your password",
                validate: (value) => value === watch("password") || "Passwords do not match"
              })}
              className={`input ${errors.confirmPassword ? 'border-red-500 text-black' : 'border-[#335c67] text-black'} focus:outline-none focus:ring-2 focus:ring-[#9e2a2b] w-full p-2 rounded`}
            />

            <button
              type="button"
              onClick={toggleShowConfirmPassword}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-500 transition-transform duration-300 hover:text-[#e09f3e] focus:outline-none"
            >
              <span className="text-xl">
                {showConfirmPassword ? '🙈' : '🐵'}
              </span>
            </button>
          </div>
          {errors.confirmPassword && <p className="text-red-500 text-sm mb-4">{errors.confirmPassword.message}</p>}

          <button
            type="submit"
            className="mt-6 w-full bg-[#335c67] text-white p-2 rounded-lg hover:bg-[#540b0e] transition-transform duration-300 transform hover:scale-105"
          >
            Sign Up
          </button>

          <p className="mt-6 text-sm text-center text-black">
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => router.push('/sign-in')}
              className="text-[#e09f3e] underline hover:text-[#540b0e] transition-transform duration-300"
            >
              Sign In
            </button>
          </p>

        </form>
      </div>

      <ToastContainer />
    </>
  );
}
