"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState, version } from "react";
import Navbar from "@/components/Navbar";
import AdminNavbar from "@/components/AdminNavbar";
import Footer from "@/components/Footer";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useRouter } from "next/navigation";

const Orders = () => {
  const { data: session, status } = useSession();
  const [orders, setOrders] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const router = useRouter();

  useEffect(() => {
    if (status === "loading") return;


    if (!session) {
      setLoading(false);
      toast.info("Please sign-in to view your orders!");
      return;
    }


    const fetchOrders = async () => {
      try {
        const res = await fetch(`/api/orders?userId=${session.user.id}`, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        });

        if (!res.ok) throw new Error("Failed to fetch orders");

        const data = await res.json();
        console.log("Orders fetched:", data); // Log the orders to the console
        setOrders(data);
      } catch (err) {
        setError(err.message);
        console.error("Error fetching orders:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [session, status, router]);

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
              ? "Loading Orders..."
              : session
                ? `${session.user.firstName}'s Orders`
                : "Please log in to view your orders."}
          </h1>

          <hr className="my-4 border-[#e09f3e]" />

          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-4 p-4 rounded-lg shadow border border-gray-200"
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
          ) : orders && orders.length > 0 ? (
            <ul className="space-y-4">
              {orders.map((order) => (
                <li
                  key={order._id}
                  className="flex flex-col gap-4 p-4 rounded-lg shadow border border-gray-200"
                >
                  <h2 className="text-xl font-medium text-[#335c67]">
                    Order ID: {order._id}
                  </h2>
                  <p className="text-[#e09f3e]">Status: {order.status}</p>
                  <p className="text-[#9e2a2b]">Total Amount: ₹{order.totalAmount.toFixed(2)}</p>
                  <p className="text-[#9e2a2b]">Tracking Number: {order.trackingNumber ? order.trackingNumber : "Not Assigned"}</p>
                  <p className="text-[#9e2a2b]">Estimated Delivery Date: {order.estimatedDeliveryDate ? new Date(order.estimatedDeliveryDate).toLocaleDateString() : "Not available"}</p>
                  <p>Payment Method: {order.paymentMethod}</p>
                  <p>Shipping Info: {order.shippingInfo.address}, {order.shippingInfo.city}, {order.shippingInfo.pin}</p>
                  <h3 className="font-semibold text-[#335c67]">Items:</h3>
                  <ul className="space-y-2">
                    {order.items.map((item) => (
                      <li key={item._id} className="flex items-center gap-4">
                        <img
                          src={item.product.imageUrl}
                          alt={item.product.name}
                          className="w-16 h-16 object-contain rounded-lg"
                        />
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
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-center text-lg text-gray-700">
              You have no orders yet. <br />
              <span className="text-[#e09f3e] font-medium">
                Browse our products and place your first order!
              </span>
            </p>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Orders;