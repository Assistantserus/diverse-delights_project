import localFont from "next/font/local";
import "./globals.css";
import "./home.css";
import ClientProvider from "@/components/ClientProvider";
import { ToastContainer, toast } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';
import VeeBot from '@/components/VeeBot';

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata = {
  title: "Diverse Delights",
  description: "Your one-stop shop for all things delightful.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ClientProvider>
          {children}
          <VeeBot />
        </ClientProvider>
        {/* Place ToastContainer at the top */}
        <ToastContainer 
          position="top-right" // Move toast to the top-right corner
          autoClose={5000} 
          hideProgressBar={false} 
          newestOnTop={false} 
          closeOnClick 
          rtl={false} 
          pauseOnFocusLoss 
          draggable 
          pauseOnHover 
        />
      </body>
    </html>
  );
}