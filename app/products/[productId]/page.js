"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AdminNavbar from "@/components/AdminNavbar";
import ProductCard from "@/components/ProductCard";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faShoppingCart, faHeart } from "@fortawesome/free-solid-svg-icons";
import Skeleton from "react-loading-skeleton";
import 'react-loading-skeleton/dist/skeleton.css';
import { ToastContainer, toast } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';


export default function ProductDetails({ params }) {
    const { productId } = params;
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [similarProducts, setSimilarProducts] = useState([]);
    const [similarProductsLoading, setSimilarProductsLoading] = useState(true);
    const [quantity, setQuantity] = useState(0);
    const [totalPrice, setTotalPrice] = useState(0);
    const router = useRouter();
    const { data: session, status } = useSession();
    const [selectedRating, setSelectedRating] = useState(0);

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const response = await fetch(`/api/products/${productId}`);
                if (!response.ok) throw new Error("Failed to fetch product");

                const data = await response.json();
                const reviewsResponse = await fetch(`/api/reviews?product=${productId}`);
                const reviewsData = await reviewsResponse.ok ? await reviewsResponse.json() : [];

                setProduct({
                    ...data,
                    reviews: reviewsData,
                });

                if (data.category) fetchSimilarProducts(data.category);
            } catch (error) {
                toast.error("Failed to fetch product:", error);
            } finally {
                setLoading(false);
            }
        };

        const fetchSimilarProducts = async (categoryId) => {
            try {
                setSimilarProductsLoading(true); // Start loading similar products
                const response = await fetch(`/api/products?category=${categoryId}&sort=reviews`);
                if (!response.ok) throw new Error("Failed to fetch similar products");

                const data = await response.json();
                const filteredSimilarProducts = data.filter((item) => item._id !== productId && item.category === categoryId);
                setSimilarProducts(filteredSimilarProducts);
            } catch (error) {
                toast.error("Failed to fetch similar products:", error);
            } finally {
                setSimilarProductsLoading(false); // Stop loading after data is fetched
            }
        };

        fetchProduct();
    }, [productId]);

    useEffect(() => {
        if (product) {
            const discountPrice = product.discount
                ? product.price - (product.price * (product.discount / 100))
                : product.price;
            setTotalPrice(quantity * discountPrice);
        }
    }, [quantity, product]);

    const discountPrice = product?.discount ? product.price - (product.price * (product.discount / 100)) : product?.price;

    const handleAddToCart = async () => {
        if (!session) {
            toast.error("Please sign in to add items to your wishlist.");
            return;
        }
        try {
            if (quantity === 0) {
                toast.error("Please select a valid quantity!");
                return;
            }

            if (quantity > product.stock) {
                toast.error("Not enough stock available!");
                return;
            }

            const cartResponse = await fetch("/api/cart", {
                method: "POST",
                body: JSON.stringify({
                    userId: session.user.id,
                    productId,
                    quantity,
                    actionType: "add",
                }),
                headers: {
                    "Content-Type": "application/json",
                },
            });

            const data = await cartResponse.json();

            if (cartResponse.ok) {
                if (data.message === "Cart updated successfully") {
                    toast.success("Cart updated successfully!");
                } else if (data.message === "Product added to cart successfully") {
                    toast.success("Product added to cart successfully!");
                }

                // Update the stock in the local state
                setProduct(prevProduct => ({
                    ...prevProduct,
                    stock: prevProduct.stock - quantity,
                }));
            } else {
                toast.error(data.message || "Error adding to cart. Please try again later.");
            }
        } catch (error) {
            toast.error("Error adding to cart. Please try again later.");
        }
    };

    const handleAddToWishlist = async () => {
        if (!session) {
            toast.error("Please sign in to add items to your wishlist.");
            return;
        }
        // Add to wishlist logic
        try {
            const response = await fetch("/api/wishlist", {
                method: "POST",
                body: JSON.stringify({
                    userId: session.user.id,
                    productId,
                }),
                headers: {
                    "Content-Type": "application/json",
                },
            });

            const data = await response.json();

            if (response.ok) {
                if (data.message === "Item already exists in wishlist") {
                    toast.error("Item is already in your wishlist!");
                } else {
                    toast.success("Product added to wishlist successfully!");
                }
            } else {
                toast.error(data.message || "An error occurred. Please try again later.");
            }
        } catch (error) {
            toast.error("An error occurred. Please try again later.");
        }
    };

    const handleQuantityChange = (e) => {
        const selectedQuantity = parseInt(e.target.value);
        if (selectedQuantity > product.stock) {
            toast.error("Not enough stock available!");
            return;
        }
        setQuantity(selectedQuantity);
    };

    const handleReviewSubmit = async (e) => {

        e.preventDefault();
        const formData = new FormData(e.target);
        const rating = parseInt(formData.get('rating'));
        const comment = formData.get('comment');
        if (!session) {
            toast.info("Please sign-in to leave a review!");
            return;
        }


        if (!comment) {
            toast.error('Please fill in all fields.');
            return;
        }

        try {
            const response = await fetch('/api/reviews', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    productId,
                    userId: session.user.id,
                    rating,
                    comment,
                }),
            });
            if (!response.ok) {
                throw new Error('Failed to submit review');
            }

            toast.success('Review submitted successfully!');
            e.target.reset();
        } catch (error) {
            toast.error('Failed to submit review. Please try again later.');
        }
    };

    // Function to calculate average rating
    const calculateAverageRating = (reviews) => {
        if (!Array.isArray(reviews) || reviews.length === 0) {
            return 0;
        }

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

    const averageRating = calculateAverageRating(product?.reviews);

    return (
        <div className="flex flex-col min-h-screen mt-16">
            <Navbar />
            {session?.user?.isAdmin && (
                <AdminNavbar />
            )}
            <main className="flex-grow p-8 flex flex-col md:flex-row items-center justify-center">
                <div className="w-full md:w-2/3 lg:w-3/4 shadow-xl rounded-lg border border-gray-300 flex flex-col md:flex-row">
                    {loading ? (
                        // Skeleton Structure for Loading State
                        <div className="flex flex-col md:flex-row w-full p-6 space-y-4">
                            <div className="flex-none w-full md:w-1/2">
                                <Skeleton height={300} />
                            </div>
                            <div className="flex-1 space-y-2 p-4">
                                <Skeleton height={40} width="80%" />
                                <Skeleton height={30} width="60%" />
                                <Skeleton count={3} />
                                <Skeleton height={20} width="30%" />
                                <Skeleton height={40} width="100px" />
                            </div>
                        </div>
                    ) : (
                        // Actual Product Details Structure
                        <>
                            <div className="flex-none w-full md:w-1/2 p-2 h-96 border border-gray-300 rounded-lg shadow-lg shadow-pink-500 overflow-hidden m-4 flex items-center justify-center">
                                <img
                                    src={product.imageUrl}
                                    alt={product.name}
                                    className="max-h-full max-w-full rounded-lg border-2 border-accent shadow-lg shadow-black object-contain"
                                />
                            </div>

                            <div className="flex-1 p-6 m-4 border-t md:border-t-0 md:border-l border-gray-300">
                                <h1 className="text-3xl font-bold text-[#540b0e] mb-4">{product.name}</h1>
                                <div className="flex items-center mb-4">
                                    <span className="mr-2 text-lg font-medium">Price:</span>
                                    {product.discount > 0 ? (
                                        <>
                                            <p className="text-lg text-red-500 line-through mr-2">₹{product.price.toFixed(2)}</p>
                                            <p className="text-lg text-[#e09f3e]">₹{discountPrice.toFixed(2)}</p>
                                            <span className="text-lg text-green-500 ml-2">({product.discount}% off)</span>
                                        </>
                                    ) : (
                                        <p className="text-lg text-[#e09f3e]">₹{product.price.toFixed(2)}</p>
                                    )}
                                </div>
                                <p className="text-gray-700 mb-4">{product.description}</p>
                                <p className={`text-sm ${product.stock > 0 ? 'text-green-500' : 'text-red-500'}`}>
                                    {product.stock > 0 ? `In Stock: ${product.stock}` : 'Out of Stock'}
                                </p>
                                {/* Rating Section */}
                                <div className="flex items-center mb-4">
                                    <span className="mr-2 text-lg font-medium">Rating:</span>
                                    {product.reviews ? renderStars(averageRating) : <span className="text-gray-300">&#9733;&#9733;&#9733;&#9733;&#9733;</span>}
                                </div>

                                {/* Quantity Selector */}
                                <div className="flex items-center text-black mb-4">
                                    <label htmlFor="quantity" className="mr-4 text-[#335c67] font-medium">Quantity:</label>
                                    <select
                                        id="quantity"
                                        value={quantity}
                                        onChange={handleQuantityChange}
                                        className="border border-gray-300 rounded p-2 w-20"
                                    >
                                        <option value={0}>0</option>
                                        {[...Array(product.stock).keys()].map((num) => (
                                            <option key={num + 1} value={num + 1}>{num + 1}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="flex">
                                    <span className="mr-2 text-lg font-medium">Total Price:</span>
                                    <p className="text-lg text-[#e09f3e]">₹{totalPrice.toFixed(2)}</p>
                                </div>
                                <div className="flex space-x-4 mt-4">
                                    <button
                                        onClick={handleAddToCart}
                                        className="flex items-center justify-center px-4 py-2 bg-pink-500 text-white rounded-lg hover:bg-black hover:text-pink-500 transition duration-300 ease-in-out flex-grow"
                                    >
                                        <FontAwesomeIcon icon={faShoppingCart} className="h-5 w-5 mr-2" />
                                        Add to Cart
                                    </button>
                                    <button
                                        onClick={handleAddToWishlist}
                                        className="flex items-center justify-center px-4 py-2 bg-pink-500 text-white rounded-lg hover:bg-black hover:text-pink-500 transition duration-300 ease-in-out"
                                    >
                                        <FontAwesomeIcon icon={faHeart} className="h-5 w-5 mr-2" />
                                        Add to Wishlist
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </main>
            {/* Ratings and Reviews Section */}
            <section className="">
                <h2 className="text-4xl font-bold text-center text-accent mb-6">
                    Ratings & Reviews
                </h2>

                <hr className="4 border-accent" />
                <h3 className="text-xl font-bold mt-4 mb-2 px-4 text-[#540b0e]">Leave a Review</h3>
                {/* Leave a Review with Star Ratings */}
                <div className="p-4">
                    <form onSubmit={handleReviewSubmit}>
                        <div className="flex items-center space-x-4 mb-4">
                            <label htmlFor="rating" className="font-medium text-[#335c67]">
                                Rating:
                            </label>
                            <div className="flex space-x-1">
                                {[1, 2, 3, 4, 5].map((value) => (
                                    <button
                                        key={value}
                                        type="button"
                                        className={`text-2xl ${selectedRating >= value
                                            ? 'text-[#e09f3e]'
                                            : 'text-gray-300'
                                            }`}
                                        onClick={() =>
                                            setSelectedRating(
                                                selectedRating === value ? 0 : value
                                            )
                                        }
                                    >
                                        ★
                                    </button>
                                ))}
                            </div>
                            <input
                                type="hidden"
                                name="rating"
                                value={selectedRating}
                                required
                            />
                        </div>
                        <textarea
                            name="comment"
                            rows="3"
                            required
                            placeholder="Write your review..."
                            className="w-full border border-gray-300 rounded p-2 mb-4"
                        ></textarea>
                        <button
                            type="submit"
                            className="px-4 py-2 bg-[#e09f3e] text-white rounded-lg hover:bg-black hover:text-[#e09f3e] transition duration-300"
                        >
                            Submit Review
                        </button>
                    </form>
                </div>

                {/* Display Existing Reviews */}
                <h3 className="text-xl font-bold mt-4 mb-2 px-4 text-[#540b0e]">Product Reviews</h3>
                {loading ? (
                    <Skeleton count={3} height={100} />
                ) : product.reviews?.length > 0 ? (
                    <div className="mt-4">
                        {product.reviews.map((review, index) => (
                            <div key={index} className="border border-gray-300 p-4 m-4 rounded-lg shadow">
                                <div className="flex items-center mb-2">
                                    <p className="font-bold text-[#335c67]">{review.user.firstName + " " + review.user.lastName}</p>
                                    <span className="ml-4 text-sm text-gray-600">
                                        {new Date(review.createdAt).toLocaleDateString()}
                                    </span>
                                </div>
                                <div className="flex items-center">
                                    <span className="text-[#e09f3e] mr-2">
                                        {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                                    </span>
                                    <span className="text-sm text-gray-600">({review.rating}/5)</span>
                                </div>
                                <p className="mt-2 text-gray-700">{review.comment}</p>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="w-full text-xl font-bold text-accent text-center">
                        No reviews yet. Be the first to leave a review!
                    </div>
                )}

            </section>

            {/* Similar Products Section */}
            <section className="w-full py-8">
                <h2 className="text-4xl font-bold text-center text-accent mb-6">
                    Similar Products
                </h2>

                <hr className="my-4 border-accent" />

                <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 mt-8">
                    {similarProductsLoading ? (
                        // Skeleton Loader for Similar Products
                        <div className="bg-gray-200 animate-pulse shadow-lg rounded-lg overflow-hidden relative border-4 border-transparent w-full md:w-80 h-96 flex flex-col items-center p-4">
                            <div className="w-full h-48 bg-gray-300 rounded-md mb-4" />
                            <div className="w-3/4 h-6 bg-gray-300 rounded mb-2" />
                            <div className="w-1/2 h-6 bg-gray-300 rounded mb-4" />
                            <div className="w-3/4 h-6 bg-gray-300 rounded mb-2" />
                            <div className="w-full h-10 bg-gray-300 rounded" />
                        </div>
                    ) : similarProducts.length > 0 ? (
                        similarProducts.map((product) => (
                            <ProductCard key={product._id} productId={product._id} />
                        ))
                    ) : (
                        <div className="w-full text-xl font-bold text-accent text-center">
                            No similar products found.
                        </div>
                    )}
                </div>
            </section>

            <Footer />

        </div>
    );
}




