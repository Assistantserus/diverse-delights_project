"use client";

import { useSession } from 'next-auth/react';
import { useEffect, useState } from "react";
import { useRouter } from 'next/navigation';
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AdminNavbar from "@/components/AdminNavbar";
import ProductCard from "@/components/ProductCard";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { toast } from "react-toastify";

export default function Products() {
    const [products, setProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [sortBy, setSortBy] = useState(null);
    const [sortOrder, setSortOrder] = useState("ascending");
    const [searchTerm, setSearchTerm] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { data: session, status } = useSession();
    const router = useRouter();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const productRes = await fetch("/api/products");
                const categoryRes = await fetch("/api/categories");

                if (!productRes.ok || !categoryRes.ok) {
                    throw new Error("Failed to fetch data");
                }

                const productData = await productRes.json();
                const categoryData = await categoryRes.json();

                // Fetch reviews for each product
                const productsWithReviews = await Promise.all(
                    productData.map(async (product) => {
                        const reviewsResponse = await fetch(`/api/reviews?product=${product._id}`);
                        const reviewsData = reviewsResponse.ok ? await reviewsResponse.json() : [];

                        return {
                            ...product,
                            reviews: reviewsData,
                        };
                    })
                );

                setProducts(productsWithReviews);
                setCategories(categoryData);
                setLoading(false);
            } catch (error) {
                setError(error.message);
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    useEffect(() => {
        let filteredData = products;

        if (selectedCategory) {
            filteredData = filteredData.filter((product) => {
                if (product.category && product.category._id) {
                    return product.category._id === selectedCategory;
                } else if (typeof product.category === "string") {
                    return product.category === selectedCategory;
                }
                return false;
            });
        }

        if (searchTerm) {
            filteredData = filteredData.filter((product) =>
                product.name.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        if (sortBy) {
            filteredData = [...filteredData].sort((a, b) => {
                if (sortBy === "date") {
                    const dateA = new Date(a.createdAt);
                    const dateB = new Date(b.createdAt);
                    return sortOrder === "ascending" ? dateA - dateB : dateB - dateA;
                } else if (sortBy === "ratings") {
                    const ratingA = a.reviews.length > 0 ? a.reviews.reduce((sum, review) => sum + review.rating, 0) / a.reviews.length : 0;
                    const ratingB = b.reviews.length > 0 ? b.reviews.reduce((sum, review) => sum + review.rating, 0) / b.reviews.length : 0;

                    return sortOrder === "ascending" ? ratingA - ratingB : ratingB - ratingA;
                }
                else {
                    const fieldA = a[sortBy];
                    const fieldB = b[sortBy];
                    return sortOrder === "ascending"
                        ? fieldA > fieldB ? 1 : -1
                        : fieldA < fieldB ? 1 : -1;
                }
            });
        }

        setFilteredProducts(filteredData);
    }, [selectedCategory, sortBy, sortOrder, searchTerm, products]);

    const handleCategoryClick = (categoryId) => {
        setSelectedCategory((prev) => (prev === categoryId ? null : categoryId));
    };

    const handleSortByClick = (sortOption) => {
        setSortBy((prev) => {
            // Reset sortOrder to "ascending" when switching sort options
            if (prev !== sortOption) {
                setSortOrder("ascending");
            }
            return prev === sortOption ? null : sortOption;
        });
    };


    const getResultsMessage = () => {
        if (loading) return "";
        if (filteredProducts.length === 0) {
            return (
                <div className="w-full text-xl font-bold text-accent text-center">
                    No products found.
                </div>
            );
        }
        return (
            <div className="w-full text-xl font-bold text-accent text-center">
                Showing {filteredProducts.length} products.
            </div>
        )
    };

    return (
        <div className="flex flex-col min-h-screen mt-16">
            <Navbar />
            {session?.user?.isAdmin && (
                <AdminNavbar />
            )}
            <main className="flex-grow py-16 bg-light">
                <div className="max-w-6xl mx-auto mb-8 px-4">
                    <h2 className="text-3xl font-bold text-center text-[#9e2a2b]">Our Products</h2>

                    <input
                        type="text"
                        placeholder="Search products..."
                        className="w-full p-2 mt-4 border border-gray-300 rounded"
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                {/* Categories */}
                <div className="max-w-6xl mx-auto mb-8 px-4">
                    <h3 className="text-xl font-bold text-[#335c67] mb-2">Categories</h3>
                    <ul className="flex flex-wrap space-x-4">
                        {loading ? (
                            Array.from({ length: 5 }).map((_, idx) => (
                                <li key={idx}>
                                    <Skeleton width={100} height={40} />
                                </li>
                            ))
                        ) : (
                            categories.map((category) => (
                                <li key={category._id}>
                                    <button
                                        className={`px-4 py-2 rounded my-2 ${selectedCategory === category._id
                                            ? "bg-[#335c67] text-white"
                                            : "bg-[#fff3b0] text-[#335c67]"
                                            }`}
                                        onClick={() => handleCategoryClick(category._id)}
                                    >
                                        {category.category}
                                    </button>
                                </li>
                            ))
                        )}
                    </ul>
                </div>

                {/* Sort By */}
                <div className="max-w-6xl mx-auto mb-8 px-4">
                    <h3 className="text-xl font-bold text-[#335c67] mb-2">Sort By</h3>
                    <ul className="flex flex-wrap space-x-4">
                        {["price", "ratings", "discount", "date"].map((option) => (
                            <li key={option}>
                                <button
                                    className={`px-4 py-2 rounded my-2 ${sortBy === option
                                        ? "bg-[#335c67] text-white"
                                        : "bg-[#fff3b0] text-[#335c67]"
                                        }`}
                                    onClick={() => handleSortByClick(option)}
                                >
                                    {option.charAt(0).toUpperCase() + option.slice(1)}
                                </button>
                            </li>
                        ))}
                    </ul>

                    {sortBy && (
                        <div className="mt-4">
                            <button
                                className={`px-4 py-2 rounded ${sortOrder === "ascending" ? "bg-[#335c67] text-white" : "bg-[#fff3b0] text-[#335c67]"}`}
                                onClick={() => setSortOrder("ascending")}
                            >
                                {sortBy === "date" ? "Oldest to Newest" : "Lowest to Highest"}
                                {/* Ascending */}
                            </button>
                            <button
                                className={`px-4 py-2 ml-4 rounded ${sortOrder === "descending" ? "bg-[#335c67] text-white" : "bg-[#fff3b0] text-[#335c67]"}`}
                                onClick={() => setSortOrder("descending")}
                            >
                                {sortBy === "date" ? "Newest to Oldest" : "Highest to Lowest"}
                                {/* Descending */}
                            </button>
                        </div>
                    )}
                </div>


                {/* Results Message */}
                <div className="max-w-6xl mx-auto mb-4 px-4">
                    <p className="text-lg text-center text-[#335c67]">{getResultsMessage()}</p>
                </div>
                {loading ? (
                    <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 mt-8 px-4">
                        {Array.from({ length: 6 }).map((_, idx) => (
                            <div key={idx} className="bg-gray-200 animate-pulse shadow-lg rounded-lg overflow-hidden relative border-4 border-transparent w-full md:w-80 h-96 flex flex-col items-center p-4">
                                <div className="w-full h-48 bg-gray-300 rounded-md mb-4" />
                                <div className="w-3/4 h-6 bg-gray-300 rounded mb-2" />
                                <div className="w-1/2 h-6 bg-gray-300 rounded mb-4" />
                                <div className="w-3/4 h-6 bg-gray-300 rounded mb-2" />
                                <div className="w-full h-10 bg-gray-300 rounded" />
                            </div>
                        ))}
                    </div>
                ) : error ? (
                    <div className="text-center text-red-500">{error}</div>
                ) : (
                    <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 mt-8 px-4">
                        {filteredProducts.length > 0 ? (
                            filteredProducts.map((product) => (
                                // Map through filtered products
                                <ProductCard key={product._id} productId={product._id} />
                            ))
                        ) : (
                            <>
                            </>
                        )}
                    </div>
                )}
            </main>
            <Footer />
        </div>
    );
}
