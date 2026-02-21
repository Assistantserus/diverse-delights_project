"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AdminNavbar from "@/components/AdminNavbar";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useRouter } from "next/navigation";

const Wishlist = () => {
  const { data: session, status } = useSession();
  const [wishlist, setWishlist] = useState({ items: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const router = useRouter();

  useEffect(() => {
    if (status === "loading") return;

    if (!session) {
      setLoading(false);
      toast.info("Please sign-in to view your wishlist!");
      return;
    }

    const fetchWishlist = async () => {
      try {
        const res = await fetch(`/api/wishlist?userId=${session.user.id}`, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        });

        if (!res.ok) throw new Error("Failed to fetch wishlist");

        const data = await res.json();

        const productsWithReviews = await Promise.all(
          data.products.map(async (product) => {
            const reviewsResponse = await fetch(`/api/reviews?product=${product._id}`);
            const reviewsData = reviewsResponse.ok ? await reviewsResponse.json() : [];
            return { ...product, reviews: reviewsData };
          })
        );

        setWishlist({ items: productsWithReviews }); // Setting the items array
      } catch (err) {
        setError(err.message);
        toast.error("Error fetching wishlist:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchWishlist();
  }, [session, status, router]);

  const handleRemoveFromWishlist = async (productId) => {
    try {
      const res = await fetch("/api/wishlist", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: session.user.id, productId }),
      });

      if (!res.ok) throw new Error("Failed to remove product from wishlist");

      // Safely update the wishlist state
      setWishlist((prev) => ({
        ...prev,
        items: prev?.items?.filter((item) => item._id !== productId) || [],
      }));
      toast.success("Item removed from wishlist successfully!");
    } catch (err) {
      console.error("Error:", err.message);
      toast.error("Failed to remove product from wishlist: " + err.message);
    }
  };


  // Function to calculate average rating
  const calculateAverageRating = (reviews) => {
    if (!reviews || reviews.length === 0) return 0;
    const totalRating = reviews.reduce((acc, review) => acc + review.rating, 0);
    return totalRating / reviews.length;
  };

  const renderStars = (averageRating) => {
    const fullStars = Math.floor(averageRating);
    const halfStar = averageRating - fullStars;
    const emptyStars = 5 - Math.ceil(fullStars + halfStar);

    return (
      <>
        <span className="mr-2">{averageRating.toFixed(1)}/5</span>
        {[...Array(fullStars)].map((_, i) => (
          <span key={`full-${i}`} className="text-yellow-500">&#9733;</span>
        ))}
        {halfStar ? <span className="text-yellow-500">&#9734;</span> : null}
        {[...Array(emptyStars)].map((_, i) => (
          <span key={`empty-${i}`} className="text-yellow-500">&#9734;</span>
        ))}
      </>
    );
  };

  return (
    <div className="flex flex-col min-h-screen mt-16">
      <Navbar />
      {session?.user?.isAdmin && (
        <AdminNavbar />
      )}
      <main className="flex-grow py-16">
        <div className="max-w-6xl mx-auto px-6 py-8 rounded-lg shadow-lg border border-gray-300">
          <h1 className="text-2xl md:text-3xl font-bold text-center text-[#335c67]">
            {loading
              ? "Loading Wishlist..."
              : session
                ? `${session.user.firstName}'s Wishlist`
                : "Please log in to view your wishlist."}
          </h1>

          <hr className="my-4 border-[#e09f3e]" />

          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-4 bg-gray-100 p-4 rounded-lg shadow border border-gray-200"
                >
                  <Skeleton width={96} height={96} className="rounded-lg" />
                  <div className="flex-grow">
                    <Skeleton width="80%" height={24} />
                    <Skeleton width="50%" height={20} className="mt-2" />
                  </div>
                  <Skeleton width={80} height={36} />
                </div>
              ))}
            </div>
          ) : wishlist.items.length > 0 ? (
            <ul className="space-y-4">
              {wishlist.items.map((item) => (
                <li
                  key={item._id}
                  className="flex items-center gap-4 p-4 rounded-lg shadow border border-gray-200"
                >
                  <div className="w-16 h-16 bg-gray-200 rounded-lg overflow-hidden">
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="flex-grow">
                    <h2 className="text-xl font-bold text-[#540b0e]">{item.name}</h2>
                    {/* Rating Section */}
                    <div className="flex items-center mt-2">
                      <span className="mr-2 text-lg font-medium">Rating:</span>
                      {item.reviews.length > 0
                        ? renderStars(calculateAverageRating(item.reviews))
                        : <span className="text-gray-300">&#9733;&#9733;&#9733;&#9733;&#9733;</span>}
                    </div>
                    <p>
                      {item.stock > 0 ? (
                        <p className="text-green-500">In Stock: {item.stock}</p>
                      ) : (
                        <p className="text-red-500">Out of Stock</p>
                      )}</p>
                    <p>
                      {item.discount > 0 ? (
                        <div className="flex">
                          <span className="mr-2 text-lg font-medium">Price:</span>
                          <p className="text-lg text-red-500 line-through mr-2">₹{item.price.toFixed(2)}</p>
                          <p className="text-lg text-[#e09f3e]">₹{(item.price - ((item.price * item.discount) / 100)).toFixed(2)} <span className="text-lg text-green-500">({item.discount}% off)</span></p>
                        </div>
                      ) : (
                        <p className="text-lg text-[#e09f3e]">₹{item.price.toFixed(2)}</p>
                      )}
                    </p>
                  </div>
                  <button
                    className="px-4 py-2 bg-[#9e2a2b] text-white font-semibold rounded-lg hover:bg-[#540b0e] transition duration-300"
                    onClick={() => handleRemoveFromWishlist(item._id)}
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-center text-lg text-gray-700">
              Your wishlist is empty. <br />
              <span className="text-[#e09f3e] font-medium">
                Browse our products and add your favorites to the wishlist!
              </span>
            </p>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Wishlist;
