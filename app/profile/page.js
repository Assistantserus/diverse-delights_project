"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AdminNavbar from "@/components/AdminNavbar";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { useSession, signOut } from "next-auth/react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

const Profile = () => {
  const { data: session, status, update } = useSession();
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const { register, handleSubmit, formState: { errors }, setValue } = useForm();

  useEffect(() => {
    if (status === "loading") return;

    if (!session) {
      toast.info("You are not signed in. Redirecting to sign-in page...");
      setTimeout(() => {
        router.push("/sign-in");
      }, 3000);
    } else {
      // Populate form with user data
      setValue("firstName", session.user.firstName || "");
      setValue("lastName", session.user.lastName || "");
      setValue("contactNumber", session.user.contactNumber || "");
    }
  }, [status, session, router, setValue]);

  const handleSignOut = () => {
    toast.success("You have been signed out!");
    signOut({ callbackUrl: "/" });
  };

  const handleEditToggle = () => {
    setIsEditing((prev) => !prev);
  };

  const handleSave = async (data) => {
    try {
      const response = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        const result = await response.json();
        toast.success(result.message || "Profile updated successfully!");

        // Update the session with the new data
        const updatedSession = { ...session, user: { ...session.user, ...data } };
        update(updatedSession);

        setIsEditing(false);
      } else {
        const errorData = await response.json();
        toast.error(errorData.message || "Failed to update profile.");
      }
    } catch (error) {
      toast.error("An unexpected error occurred. Please try again.");
    }
  };

  return (
    <div className="flex flex-col min-h-screen mt-16">
      <Navbar />
      {session?.user?.isAdmin && (
        <AdminNavbar />
      )}
      <main className="flex-grow py-12">
        {status === "loading" ? (
          <div className="max-w-md mx-auto p-6 border border-gray-300 rounded-lg shadow-md">
            <h1 className="text-2xl font-semibold text-[#335c67] text-center mb-4">
              Loading...
            </h1>
            <Skeleton height={30} className="mb-3" />
            <Skeleton height={20} width="80%" className="mb-3" />
            <Skeleton height={20} width="60%" className="mb-3" />
            <Skeleton height={40} width="50%" />
          </div>
        ) : !session ? (
          <div className="max-w-md mx-auto border border-gray-300 p-6 rounded-lg shadow-md text-center">
            <h1 className="text-2xl font-semibold text-[#335c67]">
              You are not signed in
            </h1>
            <p className="text-gray-600 mt-2">
              Please sign in to access your profile.
            </p>
          </div>
        ) : (
          <div className="max-w-lg mx-auto border border-gray-300 p-8 rounded-lg shadow-lg">
            <div className="text-center">
              <div className="w-24 h-24 mx-auto rounded-full bg-gray-200 flex items-center justify-center text-3xl font-bold text-[#9e2a2b]">
                {session.user.firstName?.[0]?.toUpperCase() || "?"}
              </div>

              {!isEditing ? (
                <div>
                  <h1 className="text-2xl font-semibold text-[#335c67] mt-4">
                    {session.user.firstName && session.user.lastName
                      ? `${session.user.firstName} ${session.user.lastName}`
                      : "N/A"}
                  </h1>
                  <div className="mt-6 space-y-4">
                    <div className="flex justify-between items-center border-b pb-2">
                      <span className="text-gray-500">Email</span>
                      <span className="text-gray-700">{session.user.email || "N/A"}</span>
                    </div>
                    <div className="flex justify-between items-center border-b pb-2">
                      <span className="text-gray-500">Phone</span>
                      <span className="text-gray-700">{session.user.contactNumber || "N/A"}</span>
                    </div>
                    <div className="flex justify-between items-center border-b pb-2">
                      <span className="text-gray-500">Role</span>
                      <span className="text-gray-700">
                        {session.user.isAdmin ? "Admin" : "Client"}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit(handleSave)}>
                  <div className="mt-4 flex gap-4">
                    <div className="relative w-full">
                      <input
                        type="text"
                        {...register("firstName", {
                          required: "First name is required",
                          maxLength: { value: 20, message: "Max length is 20 characters" },
                        })}
                        className="w-full p-2 border-b focus:outline-none text-black"
                        placeholder="First Name"
                      />
                      {errors.firstName && (
                        <span className="text-red-500 text-sm block mt-1">
                          {errors.firstName.message}
                        </span>
                      )}
                    </div>
                    <div className="relative w-full">
                      <input
                        type="text"
                        {...register("lastName", {
                          required: "Last name is required",
                          maxLength: { value: 20, message: "Max length is 20 characters" },
                        })}
                        className="w-full p-2 border-b focus:outline-none text-black"
                        placeholder="Last Name"
                      />
                      {errors.lastName && (
                        <span className="text-red-500 text-sm block mt-1">
                          {errors.lastName.message}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="mt-4 relative">
                    <input
                      type="text"
                      {...register("contactNumber", {
                        required: "Contact number is required",
                        pattern: { value: /^[0-9]{10}$/, message: "Invalid contact number" },
                      })}
                      className="w-full p-2 border-b focus:outline-none text-black"
                      placeholder="Contact Number"
                    />
                    {errors.contactNumber && (
                      <span className="text-red-500 text-sm block mt-1">
                        {errors.contactNumber.message}
                      </span>
                    )}
                  </div>
                  <div className="flex gap-4 mt-6">
                    <button
                      type="submit"
                      className="flex-1 py-2 bg-green-500 text-white font-medium rounded-lg hover:bg-[#28504e] transition"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={handleEditToggle}
                      className="flex-1 py-2 bg-gray-300 text-gray-800 font-medium rounded-lg hover:bg-gray-400 transition"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
            <div className="flex gap-4 mt-6">
              <button
                onClick={handleEditToggle}
                className="w-full py-2 bg-[#9e2a2b] text-white font-medium rounded-lg hover:bg-gray-400 transition"
              >
                Edit Profile
              </button>
              <button
                onClick={handleSignOut}
                className="w-full py-2 bg-red-500 text-white font-medium rounded-lg hover:bg-red-600 transition"
              >
                Sign Out
              </button>
            </div>
          </div>
        )}
      </main>
      <Footer />
      <ToastContainer />
    </div>
  );
};

export default Profile;
