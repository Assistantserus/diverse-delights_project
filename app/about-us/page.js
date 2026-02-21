"use client";

import { useSession } from 'next-auth/react';
import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AdminNavbar from "@/components/AdminNavbar";
import Skeleton from "react-loading-skeleton";
import 'react-loading-skeleton/dist/skeleton.css';

const AboutUs = () => {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const { data: session, status } = useSession();

  useEffect(() => {
    const fetchAdmins = async () => {
      try {
        const response = await fetch('/api/users', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json'
          }
        });

        if (!response.ok) {
          throw new Error("Failed to fetch admins' data");
        }

        const data = await response.json();
        const adminList = data.filter(user => user.isAdmin); // Filter only admins
        setAdmins(adminList);
      } catch (error) {
      } finally {
        setLoading(false); // Set loading to false after data is fetched
      }
    };

    fetchAdmins();
  }, []);

  return (
    <div className="flex flex-col min-h-screen mt-16">
      <Navbar />
      {session?.user?.isAdmin && (
        <AdminNavbar />
      )}
      <main className="flex-grow py-16">
        <div className="max-w-3xl mx-auto p-8 rounded-lg shadow-lg border border-gray-300">
          <h1 className="text-3xl font-bold text-center text-[#335c67]">About Us</h1>
          <p className="mt-4 text-gray-600">This page showcases the details of admins who have access to manage our project. As part of the final year project by Asansol Engineering College MCA students, we present their names & emails. Each admin listed here plays a critical role in the development and management of our application, ensuring it meets the required standards and functionality for our users.</p>
          <hr className="my-4 border-[#e09f3e]" />
          <ul className="mt-4 space-y-4">
            {loading ? (
              // Display skeleton loaders with animation while data is being fetched
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <div key={idx} className="flex items-center gap-4 bg-gray-100 p-4 rounded-lg shadow border border-gray-200 animate-pulse">
                    <div className="flex-grow">
                      <Skeleton width="50%" height={24} />
                      <Skeleton width="50%" height={24} className="mt-2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              admins.map((admin) => (
                <li key={admin._id} className="flex flex-col gap-4 border bg-[#fff3b0] border-[#e09f3e] p-4 rounded-lg shadow">
                  <div>
                    <p className="text-lg text-[#335c67]">Name: {admin.firstName} {admin.lastName}</p>
                    <p className="text-gray-600">Email: {admin.email}</p>
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default AboutUs;
