"use client";


import { useSession } from 'next-auth/react';
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AdminNavbar from "@/components/AdminNavbar";
import { useState } from "react";
import { toast } from "react-toastify";

const ContactUs = () => {
  const { data: session, status } = useSession();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleContactSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch('/api/contact-messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name, email, message })
      });

      if (response.ok) {
        toast.success("Message sent successfully! We'll get back to you shortly.");
        setName("");
        setEmail("");
        setMessage("");
      } else {
        const data = await response.json();
        toast.error("Failed to send message: " + data.error);
      }
    } catch (err) {
      toast.error("Failed to send message: " + err.message);
    }
  };

  return (
    <div className="flex flex-col min-h-screen mt-16">
      <Navbar />
      {session?.user?.isAdmin && (
        <AdminNavbar />
      )}
      <main className="flex-grow py-16">
        <div className="max-w-3xl mx-auto p-8 rounded-lg shadow-lg border border-gray-300">
          <h1 className="text-3xl font-bold text-center text-[#335c67]">Contact Us</h1>
          <form onSubmit={handleContactSubmit} className="mt-8 space-y-4">
            <div>
              {/* <label htmlFor="name" className="block text-[#335c67]">Name</label> */}
              <input
                type="text"
                placeholder="Name"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded mt-1 text-black"
              />
            </div>
            <div>
              {/* <label htmlFor="email" className="block text-[#335c67]">Email</label> */}
              <input
                type="email"
                placeholder="Email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded mt-1 text-black"
              />
            </div>
            <div>
              {/* <label htmlFor="message" className="block text-[#335c67]">Message</label> */}
              <textarea
                placeholder="Message"
                id="message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded mt-1 text-black"
              ></textarea>
            </div>
            <button type="submit" className="w-full py-2 bg-[#e09f3e] text-white rounded hover:bg-[#9e2a2b] transition duration-300">Send Message</button>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ContactUs;
