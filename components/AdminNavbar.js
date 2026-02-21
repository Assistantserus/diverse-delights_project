"use client";

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useState } from 'react';

export default function AdminNavbar() {
  const currentPath = usePathname();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  return (
    <div className="flex flex-col h-auto bg-[#fff3b0]">
      {/* Horizontal Navbar */}
      <nav className="bg-[#9e2a2b] text-white w-full flex justify-between items-center px-4 py-3 shadow-md">
        <Link href="/admin" className="text-lg font-bold">
          Admin Panel
        </Link>

        <ul className="hidden md:flex space-x-4">
          {[
            { href: "/admin", label: "Dashboard" },
            { href: "/admin/manage-categories", label: "Categories" },
            { href: "/admin/manage-products", label: "Products" },
            { href: "/admin/manage-orders", label: "Orders" },
            { href: "/admin/manage-users", label: "Users" },
            { href: "/admin/contact-messages", label: "Messages" }
          ].map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`px-4 py-2 rounded transition-all duration-300 ${currentPath === item.href
                    ? "bg-[#b34041] shadow-lg transform scale-105"
                    : "bg-[#6a1b1b] hover:bg-[rgba(255,243,176,0.5)]"
                  }`}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Mobile dropdown toggle */}
        <button
          onClick={toggleDropdown}
          className="md:hidden p-2 rounded text-white"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className="h-6 w-6"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 6h16M4 12h16m-7 6h7"
            />
          </svg>
        </button>
      </nav>

      {/* Dropdown menu for mobile */}
      {isDropdownOpen && (
        <div className="md:hidden bg-[#9e2a2b] text-white w-full shadow-md">
          <ul>
            {[
              { href: "/admin", label: "Dashboard" },
              { href: "/admin/manage-categories", label: "Categories" },
              { href: "/admin/manage-products", label: "Products" },
              { href: "/admin/manage-orders", label: "Orders" },
              { href: "/admin/manage-users", label: "Users" },
              { href: "/admin/contact-messages", label: "Messages" }
            ].map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setIsDropdownOpen(false)}
                  className={`block px-4 py-2 transition-all duration-300 text-center border-2 border-black ${currentPath === item.href
                      ? "bg-[#b34041] shadow-lg transform scale-105 text-2xl"
                      : "bg-[#6a1b1b] hover:bg-[rgba(255,243,176,0.5)]"
                    }`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}






