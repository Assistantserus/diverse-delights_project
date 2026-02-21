"use client";

import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AdminNavbar from "@/components/AdminNavbar";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useForm } from 'react-hook-form';

const Cart = () => {
  const { data: session, status } = useSession();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const { register, handleSubmit, formState: { errors }, setValue } = useForm();

  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => console.log('Razorpay script loaded.');
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script); // Clean up the script when the component unmounts
    };
  }, []);

  useEffect(() => {
    if (status === 'loading') return;  // Wait for session loading to complete

    if (!session) {
      setLoading(false);
      toast.info("Please sign-in to view your cart!");
      return;
    }


    const fetchCart = async () => {
      try {
        const res = await fetch('/api/cart', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.accessToken}`,
          },
        });

        if (!res.ok) {
          throw new Error('Failed to fetch cart');
        }

        const data = await res.json();
        setCart(data.cart);
      } catch (error) {
      } finally {
        setLoading(false);
      }
    };

    fetchCart();
  }, [session, status, router]);


  const handleRemoveItem = async (productId) => {
    try {
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.accessToken}`,
        },
        body: JSON.stringify({
          userId: session.user.id,
          productId,
          actionType: 'remove',
        }),
      });

      if (!res.ok) {
        throw new Error('Failed to remove item from cart');
      }

      const updatedCart = await res.json();
      setCart(updatedCart.cart);  // Immediately update the frontend state
      toast.success("Item removed successfully!");
    } catch (error) {
      toast.error(`Error: ${error.message}`);
    }
  };

  const handleProceedToCheckout = async (data) => {
    if (!data.address || !data.city || !data.pin) {
      toast.error("Please fill all the shipping information fields.");
      return;
    }

    try {
      const res = await fetch('/api/payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: cart.totalAmount,
          shippingInfo: data,
        }),
      });

      const { id, amount, currency } = await res.json();

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount,
        currency,
        name: 'Diverse Delights',
        description: 'Payment for Cart Items',
        order_id: id,
        handler: async function (response) {
          toast.success(`Payment successful! Payment ID: ${response.razorpay_payment_id}`);


          const orderData = {
            amount: cart.totalAmount,
            shippingInfo: data,
            cartItems: cart.items,
            userId: session.user.id,
            paymentMethod: "Razorpay",
            paymentId: response.razorpay_payment_id,
          };

          try {
            const orderRes = await fetch('/api/orders', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(orderData),
            });

            if (!orderRes.ok) {
              throw new Error('Failed to create order');
            }

            // If order creation is successful, proceed to clear the cart
            const clearCartResponse = await fetch('/api/cart', {
              method: 'DELETE',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${session.accessToken}`,
              },
            });

            if (!clearCartResponse.ok) {
              const responseBody = await clearCartResponse.json();
              toast.error('Failed to clear cart after payment.');
            } else {
              setCart(null);
              toast.success("Cart cleared after payment.");
            }
          } catch (error) {
            toast.error('Failed to create order. Please try again.');
          }
        },
        prefill: {
          name: session?.user?.name || '',
          email: session?.user?.email || '',
        },
        theme: {
          color: '#335c67',
        },
      };

      const rzp = new Razorpay(options);
      rzp.open();
    } catch (error) {
      toast.error(`Something went wrong. Please try again.`);
    }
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
              ? 'Loading Cart...'
              : !session
                ? 'Please log in to view your cart.'
                : `${session.user.firstName}'s Cart`}
          </h1>

          <hr className="my-4 border-[#e09f3e]" />

          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className="flex items-center gap-4 bg-gray-100 p-4 rounded-lg shadow border border-gray-200">
                  <Skeleton width={96} height={96} className="rounded-lg" />
                  <div className="flex-grow">
                    <Skeleton width="80%" height={24} />
                    <Skeleton width="50%" height={20} className="mt -2" />
                  </div>
                  <Skeleton width={80} height={36} />
                </div>
              ))}
            </div>
          ) : !session ? (
            <p className="text-center text-lg text-gray-700">
              Your cart is empty. <br />
              <span className="text-[#e09f3e] font-medium">
                Add products to your cart and place your order!
              </span>
            </p>
          ) : cart && cart.items.length > 0 ? (
            <ul className="space-y-4">
              {cart.items.map(item => (
                <li key={item.product._id} className="flex items-center gap-4 p-4 rounded-lg shadow border border-gray-200">
                  <div className="w-16 h-16 bg-gray-200 rounded-lg overflow-hidden">
                    <img
                      src={item.product.imageUrl}
                      alt={item.product.name}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="flex-grow">
                    <h2 className="text-xl font-bold text-[#540b0e]">{item.product.name}</h2>
                    <p className="mr-4 text-[#335c67] font-medium">Quantity: {item.quantity}</p>
                    {item.discount > 0 ? (
                      <>
                        <div className="flex">
                          <span className="mr-2 text-lg font-medium">Price:</span>
                          <p className="text-lg text-red-500 line-through mr-2">₹{item.originalPrice.toFixed(2)}</p>
                          <p className="text-lg text-[#e09f3e]">₹{(item.originalPrice - ((item.originalPrice * item.discount) / 100)).toFixed(2)} <span className="text-lg text-green-500">({item.discount}% off)</span></p>
                        </div>
                        <div className="flex">
                          <span className="mr-2 text-lg font-medium">Total Price:</span>
                          <p className="text-lg text-red-500 line-through mr-2">₹{(item.quantity * item.originalPrice).toFixed(2)}</p>
                          <p className="text-lg text-[#e09f3e]">₹{(item.quantity * (item.originalPrice - ((item.originalPrice * item.discount) / 100))).toFixed(2)} <span className="text-lg text-green-500">({item.discount}% off)</span></p>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex">
                          <span className="mr-2 text-lg font-medium">Price:</span>
                          <p className="text-lg text-[#e09f3e]">₹{item.finalPrice.toFixed(2)}</p>
                        </div>
                        <div className="flex">
                          <span className="mr-2 text-lg font-medium">Total Price:</span>
                          <p className="text-lg text-[#e09f3e]">₹{(item.quantity * item.finalPrice).toFixed(2)}</p>
                        </div>
                      </>
                    )}
                  </div>
                  <button
                    className="px-4 py-2 bg-[#9e2a2b] text-white font-semibold rounded-lg hover:bg-[#540b0e] transition duration-300"
                    onClick={() => handleRemoveItem(item.product._id)}
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-center text-lg text-gray-700">
              Your cart is empty. <br />
              <span className="text-[#e09f3e] font-medium">
                Add products to your cart and place your order!
              </span>
            </p>
          )}
          {cart && cart.items.length > 0 && (
            <div className="mt-20 space-y-4">
              <h2 className="text-2xl md:text-3xl font-bold text-center text-[#335c67]">Shipping Information</h2>

              <hr className="my-4 border-[#e09f3e]" />

              <form onSubmit={handleSubmit(handleProceedToCheckout)}>
                <input
                  type="text"
                  name="address"
                  placeholder="Address"
                  {...register('address', { required: 'Address is required' })}
                  className="w-full p-3 border rounded-lg my-2 text-black"
                />
                {errors.address && <p className="text-red-500 text-sm">{errors.address.message}</p>}

                <input
                  type="text"
                  name="city"
                  placeholder="City"
                  {...register('city', { required: 'City is required' })}
                  className="w-full p-3 border rounded-lg my-2 text-black"
                />
                {errors.city && <p className="text-red-500 text-sm">{errors.city.message}</p>}

                <input
                  type="text"
                  name="pin"
                  placeholder="Postal Code"
                  {...register('pin', { required: 'Postal code is required' })}
                  className="w-full p-3 border rounded-lg my-2 text-black"
                />
                {errors.pin && <p className="text-red-500 text-sm">{errors.pin.message}</p>}

                <button
                  type="submit"
                  className="w-full p-3 bg-[#e09f3e] text-white rounded-lg mt-4 hover:bg-[#540b0e] transition duration-300"
                >
                  Proceed to Checkout
                </button>
              </form>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Cart;
