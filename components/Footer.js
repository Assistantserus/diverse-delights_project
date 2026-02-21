import 'dotenv/config';
import Link from 'next/link';
import { useState, useEffect } from 'react';

// components/Footer.js
const Footer = () => {
  const [email, setEmail] = useState('');

  useEffect(() => {
    setEmail(process.env.NEXT_PUBLIC_EMAIL_USER || 'default@example.com');
  }, []);

  return (
    <div className='border-t border-t-accent'>
      {/* Connect Section */}
      <section className="connect">
        <div className="connect-text">
          <span>Let&apos;s Talk</span>
          <h2>Connect now</h2>
        </div>
        <a href="/contact-us" className="btn">Contact Us</a>
      </section>

      {/* Contact Section */}
      <section className="contact" id="contact">
        <div className="contact-box">
          <span>Connect With Us</span>
          <div className="social flex flex-col">
            <div>
              <a href="https://www.instagram.com/diverse.delights.2024/" target="_blank" rel="noopener noreferrer">
                <i className="bx bxl-instagram"></i>
              </a>
              <a href="https://www.facebook.com/profile.php?id=61567340597572" target="_blank" rel="noopener noreferrer">
                <i className="bx bxl-facebook"></i>
              </a>
              <a href="https://twitter.com/DelightsDiverse" target="_blank" rel="noopener noreferrer">
                <i className="bx bxl-twitter"></i>
              </a>
            </div>
            <div>
              <a href="https://www.linkedin.com/in/diverse-delights-829034336/" target="_blank" rel="noopener noreferrer">
                <i className="bx bxl-linkedin"></i>
              </a>
              <a href="https://github.com/diverse-delights" target="_blank" rel="noopener noreferrer">
                <i className="bx bxl-github"></i>
              </a>
              <a href="https://www.youtube.com/channel/UCiK3Wb5CcU2DLYDlELPLloQ" target="_blank" rel="noopener noreferrer">
                <i className="bx bxl-youtube"></i>
              </a>
            </div>
          </div>
        </div>
        <div className="contact-box">
          <h3>Quick Links</h3>
          <li><a href="/#">Home</a></li>
          <li><a href="/products">Products</a></li>
          <li><a href="/cart">Cart</a></li>
          <li><a href="/wishlist">Wishlist</a></li>
          <li><a href="/orders">Orders</a></li>
          <li><a href="/sign-in">Sign-In</a></li>
          <li><a href="/sign-up">Sign-Up</a></li>
          <li><a href="/#services">Services</a></li>
          <li><a href="/#about">About</a></li>
          <li><a href="/about-us">About Us</a></li>
          <li><a href="#contact">Contact</a></li>
          <li><a href="/contact-us">Contact Us</a></li>
          <li><a href="/privacy-policy">Privacy Policy</a></li>
          <li><a href="/terms-of-service">Terms Of Service</a></li>
        </div>
        <div className="contact-box address">
          <h3>Contact</h3>
          <i className="bx bxs-map"><span>Asansol, West Bengal, India</span></i>
          <i className="bx bxs-envelope"><span>{email}</span></i>
          <i className="bx bxs-phone"><span><Link href="/contact-us">Contact Us</Link></span></i>
        </div>
      </section>

        <div className="mt-4 text-sm">
          <p className='text-center'>Images by <a href="https://www.freepik.com" target='_blank' className="text-secondary hover:text-accent">Freepik</a>,
            <a href="https://unsplash.com" target='_blank' className="text-secondary hover:text-accent"> Unsplash</a>,
            <a href="https://www.pexels.com" target='_blank' className="text-secondary hover:text-accent"> Pexels</a></p>
        </div>
        
      {/* Copyright Section */}
      <div className="copyright">
        <p>© 2024 Diverse Delights. All rights reserved.</p>
      </div>
    </div>
  );
};

export default Footer;
