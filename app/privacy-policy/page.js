"use client";

import { useSession } from 'next-auth/react';
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AdminNavbar from "@/components/AdminNavbar";
import 'dotenv/config';
import Link from "next/link";

const CONTACT_US_URL = process.env.NEXT_PUBLIC_BASE_URL + '/contact-us';
const PrivacyPolicy = () => {
  const { data: session, status } = useSession();
  return (
    <div className="flex flex-col min-h-screen mt-16">
      <Navbar />
      {session?.user?.isAdmin && (
        <AdminNavbar />
      )}
      <main className="flex-grow py-16">
        <div className="max-w-3xl mx-auto p-8 rounded-lg shadow-lg border border-gray-300">
          <h1 className="text-3xl font-bold text-center text-[#335c67]">Privacy Policy</h1>
          <p className="mt-4 text-gray-600">
            Welcome to our Privacy Policy page. At Diverse Delights, we are committed to protecting and respecting your privacy. This policy explains how we collect, use, disclose, and safeguard your information when you visit our website and use our services. Please read this policy carefully to understand our views and practices regarding your personal data and how we will treat it.
          </p>
          <h2 className="text-2xl font-semibold mt-8 text-[#e09f3e]">1. Information We Collect</h2>
          <p className="mt-2 text-gray-600">
            We may collect information about you in various ways. This includes:
          </p>
          <ul className="list-disc pl-8 mt-2">
            <li>Personal Identification Information: Name, email address, phone number, and other contact details you provide when you register for an account or place an order on our website.</li>
            <li>Device Information: Information about your computer or mobile device, including IP address, operating system, browser type, and unique device identifiers.</li>
            <li>Usage Data: Information about how you use our website, products, and services, including pages visited, time spent on pages, links clicked, and other actions taken on our site.</li>
            <li>Cookies and Tracking Technologies: Information collected through cookies, web beacons, and other tracking technologies to enhance your experience on our site, gather demographic information, and monitor usage patterns. You can manage your cookie preferences through your browser settings.</li>
          </ul>
          <h2 className="text-2xl font-semibold mt-8 text-[#e09f3e]">2. How We Use Your Information</h2>
          <p className="mt-2 text-gray-600">
            The information we collect allows us to provide, operate, and improve our services, and includes:
          </p>
          <ul className="list-disc pl-8 mt-2">
            <li>To personalize your experience on our website and tailor the content and product recommendations you receive.</li>
            <li>To process transactions and manage your orders, including order confirmation, shipping updates, and customer support.</li>
            <li>To communicate with you about promotions, updates, and newsletters, if you have opted in to receive such communications.</li>
            <li>To monitor and analyze usage trends and patterns to improve our website and services, optimize user experience, and prevent fraudulent activities.</li>
            <li>To comply with legal obligations, such as maintaining transaction records for accounting purposes or responding to legal requests from authorities.</li>
          </ul>
          <h2 className="text-2xl font-semibold mt-8 text-[#e09f3e]">3. How We Share Your Information</h2>
          <p className="mt-2 text-gray-600">
            We do not sell, trade, or otherwise transfer your personal data to third parties unless we provide users with advance notice. We may share your information in the following ways:
          </p>
          <ul className="list-disc pl-8 mt-2">
            <li>With service providers and third-party partners who perform services on our behalf, such as payment processing, shipping, and marketing.</li>
            <li>With affiliates, subsidiaries, and partners to provide and improve our services, and to offer a broader range of products and services to our customers.</li>
            <li>When required by law, such as to comply with a subpoena, court order, or similar legal process.</li>
            <li>To protect our rights, property, or safety, or the rights, property, or safety of others. This includes exchanging information with other companies and organizations for fraud protection and credit risk reduction.</li>
          </ul>
          <h2 className="text-2xl font-semibold mt-8 text-[#e09f3e]">4. Data Security</h2>
          <p className="mt-2 text-gray-600">
            We implement appropriate technical and organizational measures to protect your personal data from unauthorized access, use, or disclosure. However, no data transmission over the internet or storage system can be guaranteed to be 100% secure. We encourage you to take precautions when sharing your personal data online and use strong passwords for your accounts.
          </p>
          <h2 className="text-2xl font-semibold mt-8 text-[#e09f3e]">5. Your Rights</h2>
          <p className="mt-2 text-gray-600">
            Depending on your location and applicable laws, you may have the following rights regarding your personal data:
          </p>
          <ul className="list-disc pl-8 mt-2">
            <li>The right to access your personal data we hold about you.</li>
            <li>The right to request correction of your personal data if it is inaccurate or incomplete.</li>
            <li>The right to request deletion of your personal data in certain circumstances, such as when the data is no longer necessary for the purposes for which it was collected.</li>
            <li>The right to object to processing of your personal data, and the right to data portability.</li>
            <li>The right to withdraw your consent at any time, where applicable.</li>
          </ul>
          <p className="mt-4 text-gray-600">
            If you wish to exercise any of these rights, please <Link href={CONTACT_US_URL} className="text-[#335c67] underline">contact us</Link>. We will respond to your request as soon as possible and in accordance with applicable laws.
          </p>
          <h2 className="text-2xl font-semibold mt-8 text-[#e09f3e]">6. Changes to This Privacy Policy</h2>
          <p className="mt-2 text-gray-600">
            We may update our Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page. We encourage you to review this page periodically to stay informed about how we are protecting your information.
          </p>
          <p className="mt-4 text-gray-600">
            If you have any questions about this Privacy Policy, please <Link href={CONTACT_US_URL} className="text-[#335c67] underline">contact us</Link>.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PrivacyPolicy;
