"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";

export default function ProductCard({ productId }) {
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);

    // Fetch the product data on component mount
    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const response = await fetch(`/api/products/${productId}`);
                if (!response.ok) {
                    throw new Error("Failed to fetch product data");
                }
                const data = await response.json();
                const reviewsResponse = await fetch(`/api/reviews?product=${productId}`);
                const reviewsData = await reviewsResponse.ok ? await reviewsResponse.json() : [];

                setProduct({
                    ...data,
                    reviews: reviewsData,
                });
            } catch (error) {
                console.error("Error fetching product:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [productId]);

    // Skeleton layout to display while loading
    if (loading) {
        return (
            <div className="bg-gray-200 animate-pulse shadow-lg rounded-lg overflow-hidden relative border-4 border-transparent w-full md:w-80 h-96 flex flex-col items-center p-4">
                <div className="w-full h-48 bg-gray-300 rounded-md mb-4" />
                <div className="w-3/4 h-6 bg-gray-300 rounded mb-2" />
                <div className="w-1/2 h-6 bg-gray-300 rounded mb-4" />
                <div className="w-3/4 h-6 bg-gray-300 rounded mb-2" />
                <div className="w-full h-10 bg-gray-300 rounded" />
            </div>
        );
    }

    // If product not found
    if (!product) {
        return <div>Product not found</div>;
    }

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

    const averageRating = calculateAverageRating(product?.reviews);

    return (
        <div className="bg-white shadow-lg shadow-pink-500 rounded-lg overflow-hidden relative border-4 border-black hover:shadow-pink-950 transition-shadow duration-300 w-full md:w-80">
            <div className="w-full h-48 p-2 shadow-lg shadow-orange-500 flex items-center justify-center overflow-hidden border-2 border-b-black">
                <img src={product.imageUrl} alt={product.name} className="object-contain max-h-full max-w-full shadow-lg shadow-black border-2 border-accent rounded-lg" />
            </div>
            <div className="p-4">
                <h3 className="text-xl font-semibold text-black text-center">{product.name}</h3>
                {/* Rating Section */}
                <div className="flex items-center justify-center mt-2">
                    {product.reviews ? renderStars(averageRating) : <span className="text-gray-300">&#9733;&#9733;&#9733;&#9733;&#9733;</span>}
                </div>

                <div className="flex items-center justify-center mt-2">
                    {product.discount > 0 ? (
                        <>
                            <p className="text-lg text-red-500 line-through mr-2">₹{product.price.toFixed(2)}</p>
                            <p className="text-lg text-[#e09f3e]">₹{(product.price - ((product.price * product.discount) / 100)).toFixed(2)} <span className="text-lg text-green-500">({product.discount}% off)</span></p>
                        </>
                    ) : (
                        <p className="text-lg text-[#e09f3e]">₹{product.price.toFixed(2)}</p>
                    )}
                </div>
                {product.stock > 0 ? (
                    <p className="text-sm text-green-500 mt-2 text-center">In Stock: {product.stock}</p>
                ) : (
                    <p className="text-sm text-red-500 mt-2 text-center">Out of Stock</p>
                )}
                <Link href={`/products/${product._id}`} className="mt-4 shadow-lg shadow-red-500 block text-center px-4 py-2 bg-[#335c67] text-white rounded hover:bg-[#9e2a2b] transition-transform duration-300 transform hover:scale-95">
                    View Product
                </Link>
            </div>
        </div>
    );
}