"use client";

import { useEffect, useState, useRef } from "react";
import { useSession } from "next-auth/react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AdminNavbar from "@/components/AdminNavbar";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [discountedProducts, setDiscountedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [visibleSections, setVisibleSections] = useState(new Set());
  const { data: session } = useSession();
  const router = useRouter();

  const sectionRefs = {
    home: useRef(null),
    about: useRef(null),
    menu: useRef(null),
    services: useRef(null),
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisibleSections((prev) => new Set([...prev, entry.target.id]));
          } else {
            setVisibleSections((prev) => {
              const updated = new Set(prev);
              updated.delete(entry.target.id);
              return updated;
            });
          }
        });
      },
      { threshold: 0.1 } // Adjust threshold as needed
    );

    Object.values(sectionRefs).forEach((ref) => {
      if (ref.current) observer.observe(ref.current);
    });

    return () => {
      observer.disconnect();
    };
  }, [sectionRefs]);

  // Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch("/api/products");
        const data = await response.json();

        const featured = data.filter((product) => product.isFeatured);
        setFeaturedProducts(featured);

        const discounted = data.filter((product) => product.discount > 0);
        setDiscountedProducts(discounted);
      } catch (error) {
        console.error("Failed to fetch products:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  return (
    <div className="flex flex-col min-h-screen mt-16">
      <Navbar />
      {session?.user?.isAdmin && <AdminNavbar />}
      <section
        id="home"
        ref={sectionRefs.home}
        className={`home transition-all duration-700 ${
          visibleSections.has("home") ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
        }`}
      >
        <div className="home-text text-center">
          <h1>Diverse Delights!</h1>
          <h2>Your one stop shop for all things delightful.</h2>
          <div className="flex justify-evenly">
            <Link href="#menu" className="btn">View Discounted Products</Link>
            <Link href="/products" className="btn">View All Products</Link>
          </div>
        </div>
        <div className="home-img">
          <img src="/images/hero.jpg" alt="" />
        </div>
      </section>

      <section
        id="about"
        ref={sectionRefs.about}
        className={`about transition-all duration-700 ${
          visibleSections.has("about") ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
        }`}
      >
        <div className="about-img">
          <img src="/images/about.png" alt="" />
        </div>
        <div className="about-text">
          <span>About Us</span>
          <h2>We offer the best products at great prices!</h2>
          <p>
            Our mission is to provide high-quality items that cater to your needs, ensuring a seamless
            shopping experience. With a focus on customer satisfaction, we bring you the latest trends and
            unbeatable deals.
          </p>
          <Link href="/about-us" className="btn">Learn More</Link>
        </div>
      </section>

      <section
        id="menu"
        ref={sectionRefs.menu}
        className={`menu transition-all duration-700 ${
          visibleSections.has("menu") ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
        }`}
      >
        <div className="heading">
          <span>Discounted!</span>
          <h2>Discount Delights!</h2>
          <Link href="/products" className="btn">Explore Products!</Link>
        </div>
        <div className="menu-container discounted-section">
          {discountedProducts.length === 0 ? (
            <p>No discounts available. Check back later!</p>
          ) : (
            discountedProducts.map((product) => (
              <div key={product._id} className="box border border-gray-200">
                <div className="box-img">
                  <img src={product.imageUrl} alt={product.name} />
                </div>
                <h2>{product.name}</h2>
                <h3>
                  <span className="text-lg text-red-500 line-through mr-2">₹{product.price.toFixed(2)}</span>
                  <span className="text-lg text-[#e09f3e]">
                    ₹
                    {(product.price - (product.price * product.discount) / 100).toFixed(2)}
                    <span className="text-lg text-green-500">({product.discount}% off)</span>
                  </span>
                </h3>
                <span>
                  {product.stock > 0 ? (
                    <p className="text-sm text-green-500 mt-2 text-center">In Stock: {product.stock}</p>
                  ) : (
                    <p className="text-sm text-red-500 mt-2 text-center">Out of Stock</p>
                  )}
                </span>
                <Link href={`/products/${product._id}`}>
                  <i className="bx bx-cart-alt"></i>
                </Link>
              </div>
            ))
          )}
        </div>
      </section>

      <section
        id="services"
        ref={sectionRefs.services}
        className={`services transition-all duration-700 ${
          visibleSections.has("services") ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
        }`}
      >
        <div className="heading">
          <span>Services</span>
          <h2>We provide top-notch shopping services!</h2>
        </div>
        <div className="services-container">
          <div className="s-box">
            <img src="https://images.pexels.com/photos/2536965/pexels-photo-2536965.jpeg?auto=compress&cs=tinysrgb&dpr=1&w=500.png" alt="" />
            <h3>You Order</h3>
            <p>Easily browse and select from a wide range of products tailored to your needs.</p>
          </div>
          <div className="s-box">
            <img src="https://images.pexels.com/photos/4391470/pexels-photo-4391470.jpeg?auto=compress&cs=tinysrgb&dpr=1&w=500.png" alt="" />
            <h3>Shipping</h3>
            <p>We ensure fast and reliable shipping, so your products reach you on time.</p>
          </div>
          <div className="s-box">
            <img src="https://images.pexels.com/photos/4393426/pexels-photo-4393426.jpeg?auto=compress&cs=tinysrgb&dpr=1&w=500.png" alt="" />
            <h3>Delivered</h3>
            <p>Receive your products with care, right at your doorstep.</p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
