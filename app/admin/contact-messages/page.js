"use client";

import AdminNavbar from "@/components/AdminNavbar";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { useEffect, useState } from "react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { useSession } from "next-auth/react";

export default function ContactMessages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const { data: session } = useSession();

  useEffect(() => {
    const fetchMessages = async () => {
      setLoading(true);
      setError(false);
      try {
        const res = await fetch("/api/contact-messages");

        if (!res.ok) {
          throw new Error("Failed to fetch messages");
        }

        const { messages } = await res.json(); // Destructure to get messages array
        setMessages(messages.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))); // Sort by date (newest first)
      } catch (err) {
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, []);
  return (
    <div className="flex flex-col min-h-screen mt-16">
      <Navbar />
      <AdminNavbar />
      <main className="flex-grow py-16">
        <div className="max-w-6xl mx-auto px-6 py-8 rounded-lg shadow-lg border border-gray-300">
          <h1 className="text-2xl md:text-3xl font-bold text-center text-[#335c67]">
            {loading
              ? 'Loading Messages...'
              : 'Contact Messages'}
          </h1>

          <hr className="my-4 border-[#e09f3e]" />

          {loading ? (
            <div className="space-y-4 mt-4">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className="flex items-center gap-4 bg-gray-100 p-4 rounded-lg shadow border border-gray-200 animate-pulse">
                  <div className="flex-grow">
                    <Skeleton width="50%" height={24} />
                    <Skeleton width="50%" height={24} className="mt-2" />
                    <Skeleton width="50%" height={24} className="mt-2" />
                    <Skeleton width="50%" height={24} className="mt-2" />
                  </div>
                </div>
              ))}
            </div>
          ) : messages && messages.length > 0 ? (
            <ul className="space-y-4">
              {messages.map(message => (
                <li key={message._id} className="flex items-center gap-4 p-4 rounded-lg shadow border border-gray-200">
                  <div className="flex-grow">
                    <h2 className="text-xl font-semibold text-[#335c67]">Message from {message.name}</h2>
                    <p className="text-lg">{message.message}</p>
                    <p className="text-sm text-gray-600">Email: {message.email}</p>
                    <p className="text-sm text-gray-500">Date: {new Date(message.createdAt).toLocaleDateString()}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-center text-lg text-gray-700">
              No messages available at the moment.
            </p>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};
