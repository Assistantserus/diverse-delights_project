"use client";

import Navbar from "@/components/Navbar";
import AdminNavbar from "@/components/AdminNavbar";
import Footer from "@/components/Footer";
import { useEffect, useState } from "react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

export default function Dashboard() {
  const [metrics, setMetrics] = useState({
    totalCategories: 0,
    totalProducts: 0,
    totalUsers: 0,
    totalAdmins: 0,
    totalClients: 0,
    totalOrders: 0,
    totalPending: 0,
    totalProcessing: 0,
    totalShipped: 0,
    totalDelivered: 0,
    totalRevenue: 0,
    totalMessages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(false);
      try {
        const [productsRes, ordersRes, usersRes, categoriesRes, messagesRes] = await Promise.all([
          fetch("/api/products"),
          fetch("/api/orders"),
          fetch("/api/users"),
          fetch("/api/categories"),
          fetch("/api/contact-messages"),
        ]);

        if (!productsRes.ok || !ordersRes.ok || !usersRes.ok || !categoriesRes.ok || !messagesRes.ok) {
          throw new Error("Failed to fetch data");
        }
        const [products, orders, users, categories, messages] = await Promise.all([
          productsRes.json(),
          ordersRes.json(),
          usersRes.json(),
          categoriesRes.json(),
          messagesRes.json(),
        ]);

        const totalAdmins = users.filter((user) => user.isAdmin === true).length;
        const totalClients = users.filter((user) => user.isAdmin === false).length;

        const totalPending = orders.filter((order) => order.status === 'Pending').length;
        const totalProcessing= orders.filter((order) => order.status === 'Processing').length;
        const totalShipped = orders.filter((order) => order.status === 'Shipped').length;
        const totalDelivered= orders.filter((order) => order.status === 'Delivered').length;
        const totalRevenue = orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
        
        
        setMetrics({
          totalCategories: categories.length || 0,
          totalProducts: products.length || 0,
          totalOrders: orders.length || 0,
          totalUsers: users.length || 0,
          totalAdmins,
          totalClients,
          totalPending,
          totalProcessing,
          totalShipped,
          totalDelivered,
          totalRevenue: totalRevenue.toFixed(2),
          totalMessages: messages.messages.length || 0
        });

      } catch (err) {
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="flex flex-col min-h-screen mt-16">
      <Navbar />
      <AdminNavbar />
      <main className="flex-grow py-16">
        <div className="max-w-4xl mx-auto px-6 py-8 rounded-lg shadow-lg border border-gray-300">
          <h1 className="text-2xl md:text-3xl font-bold text-center text-[#335c67]">Admin Dashboard</h1>
          <hr className="my-4 border-[#e09f3e]" />

          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} width="100%" height={80} />
              ))}
            </div>
          ) : error ? (
            <p className="text-center text-red-600">Failed to load metrics. Please try again later.</p>
          ) : (
            <div className="space-y-4">
              <div className=" p-4 rounded-lg shadow-lg flex flex-col items-center justify-center border border-gray-300">
                <h2 className="text-xl font-semibold text-[#335c67]">Total Revenue</h2>
                <p className="text-2xl">₹{metrics.totalRevenue}</p>
              </div>
              <div className=" p-4 rounded-lg shadow-lg flex flex-col items-center justify-center border border-gray-300">
                <h2 className="text-xl font-semibold text-[#335c67]">Total Messages</h2>
                <p className="text-2xl">{metrics.totalMessages}</p>
              </div>
              <div className=" p-4 rounded-lg shadow-lg flex flex-col items-center justify-center border border-gray-300">
                <h2 className="text-xl font-semibold text-[#335c67]">Total Users</h2>
                <p className="text-2xl">{metrics.totalUsers}</p>
                <p className="text-sm text-gray-600">
                  Admins: {metrics.totalAdmins} | Clients: {metrics.totalClients}
                </p>
              </div>
              <div className=" p-4 rounded-lg shadow-lg flex flex-col items-center justify-center border border-gray-300">
                <h2 className="text-xl font-semibold text-[#335c67]">Total Orders</h2>
                <p className="text-2xl">{metrics.totalOrders}</p>
                <p className="text-sm text-gray-600">
                  Pending: {metrics.totalPending} | Processing: {metrics.totalProcessing} | Shipped: {metrics.totalShipped} | Delivered: {metrics.totalDelivered}
                </p>
              </div>
              <div className=" p-4 rounded-lg shadow-lg flex flex-col items-center justify-center border border-gray-300">
                <h2 className="text-xl font-semibold text-[#335c67]">Total Products</h2>
                <p className="text-2xl">{metrics.totalProducts}</p>
              </div>
              <div className=" p-4 rounded-lg shadow-lg flex flex-col items-center justify-center border border-gray-300">
                <h2 className="text-xl font-semibold text-[#335c67]">Total Categories</h2>
                <p className="text-2xl">{metrics.totalCategories}</p>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
