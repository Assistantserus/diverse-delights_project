"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast, ToastContainer } from "react-toastify";
import { useRouter } from "next/navigation";
import "react-toastify/dist/ReactToastify.css";

export default function ResetPassword() {
  const { register, handleSubmit, watch, formState: { errors }, reset } = useForm();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0); // Countdown timer for OTP
  const [otpValidityLeft, setOtpValidityLeft] = useState(0); // Timer for verified OTP validity
  const router = useRouter();

  const handleSendOtp = async (data) => {
    try {
      setLoading(true);
      const response = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: data.email }),
      });
      if (response.ok) {
        toast.success("OTP sent successfully! Check your email.");
        setOtpSent(true);
        setTimeLeft(120); // Start 2-minute countdown for OTP entry
      } else {
        toast.error("Failed to send OTP. Please try again.");
      }
    } catch (error) {
      toast.error("Failed to send OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (data) => {
    try {
      setLoading(true);
      const response = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: data.email, otp: data.otp }),
      });
      const result = await response.json();
      if (response.ok && result.success) {
        toast.success("OTP verified successfully!");
        setOtpVerified(true);
        setOtpValidityLeft(300); // Start 5-minute countdown for OTP validity
      } else {
        toast.error("Invalid OTP. Please try again.");
      }
    } catch (error) {
      toast.error("Failed to verify OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const toggleShowPassword = () => setShowPassword(!showPassword);
  const toggleShowConfirmPassword = () => setShowConfirmPassword(!showConfirmPassword);
  
  const handlePasswordReset = async (data) => {
    if (data.password !== data.confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: data.email, newPassword: data.password }),
      });

      const result = await response.json();

      if (response.ok) {
        toast.success("Password reset successfully!");
        router.push("/sign-in");
      } else {
        toast.error(result.error || "Failed to reset password. Please try again.");
      }
    } catch (error) {
      toast.error(error.message || "Failed to reset password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Countdown timer effect for OTP entry
  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    }
    if (timeLeft <= 0 && otpSent) {
      setOtpSent(false);
      setOtpVerified(false);
      reset();
    }
  }, [timeLeft, otpSent, reset]);

  // Countdown timer effect for OTP validity
  useEffect(() => {
    if (otpValidityLeft > 0) {
      const timer = setInterval(() => {
        setOtpValidityLeft((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    }
    if (otpValidityLeft <= 0 && otpVerified) {
      setOtpVerified(false);
      setOtpSent(false);
      reset();
    }
  }, [otpValidityLeft, otpVerified, reset]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#540b0e] bg-opacity-90 py-12 px-4">
      <div className="bg-[#fff3b0] p-8 rounded-lg shadow-lg max-w-sm w-full animate-fadeInUp relative">
        <h2 className="text-4xl font-bold text-[#335c67] mb-6 text-center">Reset Password</h2>

        {!otpSent && (
          <form onSubmit={handleSubmit(handleSendOtp)} className="mb-6">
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
            <button
              type="submit"
              className={`w-full p-2 rounded bg-[#335c67] text-white hover:bg-[#540b0e] transition mt-2 ${loading ? "opacity-50" : ""
                }`}
              disabled={loading}
            >
              {loading ? "Sending OTP..." : "Send OTP"}
            </button>
          </form>
        )}

        {otpSent && timeLeft > 0 && (
          <>
            <p className="text-sm text-[#335c67] mb-4">OTP will expire in {timeLeft}s</p>

            {!otpVerified && (
              <form onSubmit={handleSubmit(handleVerifyOtp)} className="mb-6">
                <div className="mb-4">
                  <input
                    type="text"
                    placeholder="Enter OTP"
                    {...register("otp", { required: "OTP is required" })}
                    className={`input ${errors.otp ? "border-red-500 text-black" : "border-[#335c67] text-black"} w-full p-2 rounded`}
                  />
                </div>
                {errors.otp && <p className="text-red-500 text-sm mb-4">{errors.otp.message}</p>}
                <button
                  type="submit"
                  className="w-full bg-[#9e2a2b] text-white p-2 rounded hover:bg-[#540b0e] transition"
                  disabled={loading}
                >
                  {loading ? "Verifying OTP..." : "Verify OTP"}
                </button>
              </form>
            )}
          </>
        )}

        {otpVerified && otpValidityLeft > 0 && (
          <form onSubmit={handleSubmit(handlePasswordReset)} className="mt-6">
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
              className="w-full bg-[#335c67] text-white p-2 rounded hover:bg-[#540b0e] transition"
              disabled={loading}
            >
              {loading ? "Resetting..." : "Reset Password"}
            </button>
          </form>
        )}


        <p className="mt-6 text-sm text-center text-black">
          Remember your password?{' '}
          <button
            type="button"
            onClick={() => router.push('/sign-in')}
            className="text-[#e09f3e] underline hover:text-[#540b0e] transition-transform duration-300"
          >
            Sign In
          </button>
        </p>

      </div>

      <ToastContainer />
    </div>
  );
}
