"use client";

import { useState, useEffect } from "react";
import { toast, ToastContainer } from "react-toastify";
import { useSession } from "next-auth/react";
import Skeleton from "react-loading-skeleton";
import "react-toastify/dist/ReactToastify.css";
import "react-loading-skeleton/dist/skeleton.css";
import Navbar from "@/components/Navbar";
import AdminNavbar from "@/components/AdminNavbar";
import Footer from "@/components/Footer";

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const { data: session } = useSession();

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/users");
      const data = await response.json();
      setUsers(data);
    } catch (error) {
      toast.error("Failed to fetch users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const adminUsers = users.filter((user) => user.isAdmin);
  const sortedAdminUsers = [...adminUsers].sort((a, b) => {
    if (!session || !session.user?.id) return 0;
    if (String(a._id) === String(session.user.id)) return -1;
    if (String(b._id) === String(session.user.id)) return 1;
    return 0;
  });

  const clientUsers = users.filter((user) => !user.isAdmin);

  return (
    <div className="flex flex-col min-h-screen mt-16">
      <Navbar />
      <AdminNavbar />
      <main className="flex-grow py-16">
        <div className="max-w-6xl mx-auto px-6 py-8 rounded-lg shadow-lg border border-gray-300">
          <h1 className="text-2xl md:text-3xl font-bold text-center text-[#335c67]">
            Manage Users
          </h1>
          <hr className="my-4 border-[#e09f3e]" />

          {loading ? (
            <div className="space-y-4 mt-16">
              {/* Admin Section Skeleton */}
              <section className="mb-6 p-4 rounded-lg shadow border border-gray-200 overflow-hidden">
                <h2 className="text-xl font-bold text-[#335c67]">Admins</h2>
                <div className="space-y-4 mt-4">
                  {Array.from({ length: 3 }).map((_, idx) => (
                    <div key={idx} className="flex items-center gap-4 p-4 rounded-lg bg-gray-200 shadow border border-gray-200 animate-pulse">
                      <div className="flex-grow">
                        <Skeleton width="50%" height={24} />
                        <Skeleton width="50%" height={24} className="mt-2" />
                        <Skeleton width="50%" height={24} className="mt-2" />
                        <Skeleton width="50%" height={24} className="mt-2" />
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <hr className="my-4 border-[#e09f3e]" />

              {/* Client Section Skeleton */}
              <section className="mb-6 p-4 bg-gray-200 rounded-lg shadow border border-gray-200 overflow-hidden">
                <h2 className="text-xl font-bold text-[#335c67]">Clients</h2>
                <div className="space-y-4 mt-4">
                  {Array.from({ length: 3 }).map((_, idx) => (
                    <div key={idx} className="flex items-center gap-4 p-4 rounded-lg shadow border border-gray-200 animate-pulse">
                      <div className="flex-grow">
                        <Skeleton width="50%" height={24} />
                        <Skeleton width="50%" height={24} className="mt-2" />
                        <Skeleton width="50%" height={24} className="mt-2" />
                        <Skeleton width="50%" height={24} className="mt-2" />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          ) : (
            <>
              {/* Admin Section */}
              <section className="mb-6 p-4 rounded-lg shadow border border-gray-200 overflow-hidden">
                <h2 className="text-xl font-bold text-[#335c67]">Admins</h2>
                {sortedAdminUsers.length > 0 ? (
                  <ul className="space-y-2 mt-4">
                    {sortedAdminUsers.map((user) => (
                      <li
                        key={user._id}
                        className={`p-4 rounded-lg shadow border ${user._id === session.user.id
                          ? "bg-[#e09f3e] text-white border-[#9e2a2b]"
                          : "bg-[#fff3b0] text-black border-[#e09f3e]"}`
                        }
                      >
                        <p>
                          <strong>Name:</strong> {user.firstName} {user.lastName}
                        </p>
                        <p>
                          <strong>Email:</strong> {user.email}
                        </p>
                        <p>
                          <strong>Contact Number:</strong> {user.contactNumber}
                        </p>
                        <p>
                          <strong>Role:</strong> Admin
                        </p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-500 mt-4">No admins found.</p>
                )}
              </section>

              <hr className="my-4 border-[#e09f3e]" />

              {/* Client Section */}
              <section className="mb-6 p-4 rounded-lg shadow border border-gray-200 overflow-hidden">
                <h2 className="text-xl font-bold text-[#335c67]">Clients</h2>
                {clientUsers.length > 0 ? (
                  <ul className="space-y-2 mt-4">
                    {clientUsers.map((user) => (
                      <li
                        key={user._id}
                        className="flex flex-col md:flex-row items-start md:items-center gap-4 p-4 rounded-lg shadow border border-gray-200"
                      >
                        <div className="flex flex-col">
                          <p>
                            <strong>Name:</strong> {user.firstName} {user.lastName}
                          </p>
                          <p>
                            <strong>Email:</strong> {user.email}
                          </p>
                          <p>
                            <strong>Contact Number:</strong> {user.contactNumber}
                          </p>
                          <p>
                            <strong>Role:</strong> Client
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-500 mt-4">No clients found.</p>
                )}
              </section>
            </>
          )}
        </div>
        <ToastContainer />
      </main>
      <Footer />
    </div>
  );
};

export default ManageUsers;
