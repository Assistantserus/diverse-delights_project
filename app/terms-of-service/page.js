"use client";

import 'dotenv/config';
import { useSession } from 'next-auth/react';
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AdminNavbar from '@/components/AdminNavbar';
import Link from 'next/link';

const CONTACT_US_URL = process.env.NEXT_PUBLIC_BASE_URL + '/contact-us';

const TermsOfService = () => {
  const { data: session, status } = useSession();
  return (
    <div className="flex flex-col min-h-screen mt-16">
      <Navbar />
      {session?.user?.isAdmin && (
        <AdminNavbar />
      )}
      <main className="flex-grow py-16">
        <div className="max-w-3xl mx-auto p-8 rounded-lg shadow-lg border border-gray-300">
          <h1 className="text-3xl font-bold text-center text-[#335c67]">Terms of Service</h1>
          <p className="mt-4 text-gray-600">
            Welcome to our website! These terms and conditions outline the rules and regulations for the use of our website. By accessing this website, we assume you accept these terms and conditions in full. Do not continue to use our website if you do not accept all of the terms and conditions stated on this page.
          </p>
          <h2 className="text-2xl font-semibold mt-8 text-[#e09f3e]">1. Agreement to Terms</h2>
          <p className="mt-2 text-gray-600">
            By accessing this website, you agree to comply with and be bound by these terms and conditions, along with any other policies or guidelines posted on our site. If you do not agree to these terms, please do not use our website. These terms and conditions are subject to change without notice, and it is your responsibility to review them periodically.
          </p>
          <h2 className="text-2xl font-semibold mt-8 text-[#e09f3e]">2. Use of Website</h2>
          <p className="mt-2 text-gray-600">
            You must be at least 18 years old to use our website. If you are under 18, you may only use the site under the supervision of a parent or guardian. You may not use our website for any unlawful purpose or to solicit others to perform or participate in any unlawful acts. You may not use the site in any way that violates any local, state, national, or international law or regulation.
          </p>
          <h2 className="text-2xl font-semibold mt-8 text-[#e09f3e]">3. Copyright and Image Usage</h2>
          <p className="mt-2 text-gray-600">
            Images displayed on this website are sourced from third-party platforms or suppliers. We do not claim ownership of these images unless explicitly stated. Where required, image credits or source links are provided in the footer of the website.
          </p>
          <p className="mt-2 text-gray-600">
            If you are the rightful owner of any image displayed on this website and believe it is being used without proper authorization, please <Link href={CONTACT_US_URL} className="text-[#335c67] underline">contact us</Link>, and we will promptly address the issue.
          </p>
          <h2 className="text-2xl font-semibold mt-8 text-[#e09f3e]">4. User Accounts</h2>
          <p className="mt-2 text-gray-600">
            If you create an account on our website, you are responsible for maintaining the confidentiality of your account and password and for restricting access to your computer. You agree to accept responsibility for all activities that occur under your account or password. We reserve the right to refuse service, terminate accounts, remove or edit content, or cancel orders at our sole discretion.
          </p>
          <h2 className="text-2xl font-semibold mt-8 text-[#e09f3e]">5. Changes to Terms of Service</h2>
          <p className="mt-2 text-gray-600">
            We may update our Terms of Service from time to time. We will notify you of any changes by posting the new Terms of Service on this page. It is your responsibility to review this page periodically for updates. Your continued use of our website after any changes to these terms will be deemed as acceptance of those changes.
          </p>
          <p className="mt-4 text-gray-600">
            If you have any questions about these Terms of Service, please <Link href={CONTACT_US_URL} className="text-[#335c67] underline">contact us</Link>.
          </p>
        </div>
      </main>
      <Footer />
    </div>

  );
};

export default TermsOfService;
