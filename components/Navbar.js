import '@/app/home.css';
import { useEffect } from "react";
import { useSession } from 'next-auth/react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';

const Navbar = () => {
  const { data: session } = useSession();
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window !== 'undefined') { 
      // Ensure window is available
      const menu = document.querySelector('#menu-icon');
      const navbar = document.querySelector('.navbar');
      const darkmode = document.querySelector('#darkmode');

      // Load dark mode preference from local storage
      const isDarkMode = localStorage.getItem('dark-mode') === 'true';
      if (isDarkMode) {
        document.body.classList.add('active');
        darkmode.classList.replace('bx-moon', 'bx-sun');
      } else {
        document.body.classList.remove('active');
        darkmode.classList.replace('bx-sun', 'bx-moon');
      }

      // Navbar Toggle
      menu.onclick = () => {
        navbar.classList.toggle('active');
      };

      window.onscroll = () => {
        navbar.classList.remove('active');
      };

      // Dark Mode Toggle
      darkmode.onclick = () => {
        const isCurrentlyDark = darkmode.classList.contains('bx-moon');
        if (isCurrentlyDark) {
          darkmode.classList.replace('bx-moon', 'bx-sun');
          document.body.classList.add('active');
          localStorage.setItem('dark-mode', 'true'); // Save preference
        } else {
          darkmode.classList.replace('bx-sun', 'bx-moon');
          document.body.classList.remove('active');
          localStorage.setItem('dark-mode', 'false'); // Save preference
        }
      };
    }
  }, []);

  return (
    <header className='border-b border-b-accent'>
      <link
        href="https://cdn.jsdelivr.net/npm/boxicons@2.1.4/css/boxicons.min.css"
        rel="stylesheet"
      />
      <a href="/#" className="logo">DiverseDelights</a>
      <div className="bx bx-menu" id="menu-icon"></div>

      <ul className="navbar">
        <li><Link href="/" className={pathname === "/" ? "active" : ""}>Home</Link></li>
        <li><Link href="/products" className={pathname === "/products" ? "active" : ""}>Products</Link></li>
        <li><Link href="/cart" className={pathname === "/cart" ? "active" : ""}>Cart</Link></li>
        <li><Link href="/wishlist" className={pathname === "/wishlist" ? "active" : ""}>Wishlist</Link></li>
        <li><Link href="/orders" className={pathname === "/orders" ? "active" : ""}>Orders</Link></li>
        <li><Link href="/#about" className={pathname === "/#about" ? "active" : ""}>About</Link></li>
        <li><Link href="/#menu" className={pathname === "/#menu" ? "active" : ""}>Discounted</Link></li>
        <li><Link href="/#services" className={pathname === "/#services" ? "active" : ""}>Services</Link></li>
        <li><Link href="#contact" className={pathname === "#contact" ? "active" : ""}>Contact</Link></li>
        {session
          ? <li><Link href="/profile" className={pathname === "/profile" ? "active" : ""}>Profile</Link></li>
          : <li><Link href="/sign-in" className={pathname === "/sign-in" ? "active" : ""}>Login</Link></li>
        }
      </ul>
      <div className="bx bx-moon" id="darkmode"></div>
    </header>
  );
};

export default Navbar;
