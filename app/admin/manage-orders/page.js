"use client";

import { useState, useEffect, version } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Navbar from "@/components/Navbar";
import AdminNavbar from "@/components/AdminNavbar";
import Footer from "@/components/Footer";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

const ManageOrders = () => {
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState({});
  const [loading, setLoading] = useState(true);

  const statuses = ["Pending", "Processing", "Shipped", "Delivered"];

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/orders");
      if (!response.ok) {
        throw new Error("Failed to fetch orders");
      }
      const data = await response.json();
      setOrders(data);
      fetchUsers(data);
    } catch (error) {
      toast.error(error.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async (orders) => {
    try {
      const userIds = [...new Set(orders.map((order) => order.user))];
      const userPromises = userIds.map(async (id) => {
        try {
          const response = await fetch(`/api/users/${id}`);
          const user = await response.json();
          const fullName = `${user.firstName || ""} ${user.lastName || ""}`.trim();
          return { id, user: { ...user, fullName } };
        } catch {
          return { id, user: { fullName: "Unknown" } };
        }
      });

      const usersData = await Promise.all(userPromises);
      const usersMap = usersData.reduce((acc, { id, user }) => {
        acc[id] = user;
        return acc;
      }, {});
      setUsers(usersMap);
    } catch (error) {
      toast.error("Failed to fetch user details.");
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    const order = orders.find((order) => order._id === orderId);
    let estimatedDeliveryDate;

    // Adjust delivery date based on the new status
    switch (newStatus) {
      case "Pending":
        estimatedDeliveryDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(); // 7 days
        break;
      case "Processing":
        estimatedDeliveryDate = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(); // 5 days
        break;
      case "Shipped":
        estimatedDeliveryDate = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(); // 3 days
        break;
      case "Delivered":
        estimatedDeliveryDate = new Date(Date.now()).toISOString(); // 0 days
        break;
      default:
        break;
    }

    // Update state optimistically
    setOrders((prevOrders) =>
      prevOrders.map((order) =>
        order._id === orderId
          ? { ...order, status: newStatus, estimatedDeliveryDate }
          : order
      )
    );

    toast.success("Order status updated successfully!");

    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus, estimatedDeliveryDate }),
      });

      if (!response.ok) {
        throw new Error("Failed to update order status.");
      }

      const updatedOrder = await response.json();
      // Update state with the saved order
      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order._id === updatedOrder._id ? updatedOrder : order
        )
      );

    } catch (error) {
      toast.error(error.message || "An error occurred while updating order status.");
    }
  };

  const activeOrders = orders.filter((order) => order.status !== "Delivered");
  const completedOrders = orders.filter((order) => order.status === "Delivered");

  return (
    <div className="flex flex-col min-h-screen mt-16">
      <Navbar />
      <AdminNavbar />
      <main className="flex-grow py-16">
        <div className="max-w-6xl mx-auto px-6 py-8 rounded-lg shadow-lg border border-gray-300">
          <h1 className="text-2xl md:text-3xl font-bold text-center text-[#335c67]">
            Manage Orders
          </h1>
          <hr className="my-4 border-[#e09f3e]" />

          <div className="mb-6 p-4 rounded-lg shadow border border-gray-200 overflow-hidden">
            <h2 className="text-xl font-bold text-[#335c67]">Active Orders</h2>
            {loading ? (
              <div className="space-y-4 mt-6">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col gap-4 p-4 rounded-lg shadow border bg-gray-200 border-gray-200"
                  >
                      <Skeleton width="80%" height={50} />
                      <Skeleton width="80%" height={50} className="mt-2" />
                      <Skeleton width="40%" height={150} className="mt-2" />
                      <Skeleton width="80%" height={50} className="mt-2" />
                  </div>
                ))}
              </div>
            ) : activeOrders.length > 0 ? (
              <ul className="space-y-4 mt-6">
                {activeOrders.map((order) => (
                  <li
                    key={order._id}
                    className="flex flex-col gap-4 p-4 rounded-lg shadow border border-gray-200"
                  >
                    <div className="flex flex-wrap justify-between gap-4">
                      <div>
                        <p className="font-bold">Order ID:</p> {order._id || "Unknown"}
                      </div>
                      <div>
                        <p className="font-bold">User:</p> {users[order.user]?.fullName || "Unknown"}
                      </div>
                    </div>

                    <div className="flex flex-wrap justify-between gap-4">
                      <div>
                        <p className="font-bold">Total Amount:</p> {order.totalAmount.toFixed(2) || "Unknown"}
                      </div>
                      <div>
                        <p className="font-bold">Payment Method:</p> {order.paymentMethod || "Unknown"}
                      </div>
                      <div>
                        <p className="font-bold">Shipping Info:</p> {order.shippingInfo.address}, {order.shippingInfo.city}, {order.shippingInfo.pin}
                      </div>
                    </div>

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

                    <div className="flex flex-wrap justify-between gap-4">
                      <div className="flex flex-col">
                        <p className="font-bold">Status:</p>
                        <div className="flex gap-2">
                          {statuses.map((status) => (
                            <label key={status} className="flex items-center gap-2">
                              <input
                                type="radio"
                                checked={order.status === status}
                                onChange={() => handleStatusChange(order._id, status)}
                                className="cursor-pointer"
                              />
                              {status}
                            </label>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="font-bold">Tracking Number:</p>
                        {order.trackingNumber || "Not assigned"}
                      </div>
                      <div>
                        <p className="font-bold">Estimated Delivery:</p>
                        {order.estimatedDeliveryDate
                          ? new Date(order.estimatedDeliveryDate).toLocaleDateString()
                          : "Not available"}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500 mt-4">No active orders found.</p>
            )}
          </div>

          <div className="mb-6 p-4 rounded-lg shadow border border-gray-300 overflow-hidden">
            <h2 className="text-xl font-bold text-[#335c67]">Completed Orders</h2>
            {loading ? (
              <div className="space-y-4 mt-6">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col gap-4 p-4 rounded-lg shadow border border-gray-200"
                  >
                      <Skeleton width="80%" height={50} />
                      <Skeleton width="80%" height={50} className="mt-2" />
                      <Skeleton width="40%" height={150} className="mt-2" />
                      <Skeleton width="80%" height={50} className="mt-2" />
                  </div>
                ))}
              </div>
            ) : completedOrders.length > 0 ? (
              <ul className="space-y-4 mt-6">
                {completedOrders.map((order) => (
                  <li
                    key={order._id}
                    className="flex flex-col gap-4 p-4 rounded-lg shadow border border-gray-200"
                  >
                    <div className="flex flex-wrap justify-between gap-4">
                      <div>
                        <p className="font-bold">Order ID:</p> {order._id || "Unknown"}
                      </div>
                      <div>
                        <p className="font-bold">User:</p> {users[order.user]?.fullName || "Unknown"}
                      </div>
                    </div>


                    <div className="flex flex-wrap justify-between gap-4">
                      <div>
                        <p className="font-bold">Total Amount:</p> {order.totalAmount.toFixed(2) || "Unknown"}
                      </div>
                      <div>
                        <p className="font-bold">Payment Method:</p> {order.paymentMethod || "Unknown"}
                      </div>
                      <div>
                        <p className="font-bold">Shipping Info:</p> {order.shippingInfo.address}, {order.shippingInfo.city}, {order.shippingInfo.pin}
                      </div>
                    </div>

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


                    <div className="flex flex-wrap justify-between gap-4">
                      <div>
                        <p className="font-bold">Tracking Number:</p>
                        {order.trackingNumber || "Not assigned"}
                      </div>
                      <div>
                        <p className="font-bold">Delivery Date:</p>
                        {order.estimatedDeliveryDate
                          ? new Date(order.estimatedDeliveryDate).toLocaleDateString()
                          : "Not available"}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500 mt-4">No completed orders found.</p>
            )}
          </div>
        </div>
      </main>
      <Footer />
      <ToastContainer position="top-right" autoClose={5000} hideProgressBar />
    </div>
  );
};

export default ManageOrders;
