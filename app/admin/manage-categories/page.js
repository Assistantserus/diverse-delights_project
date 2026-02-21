"use client";

import { useState, useEffect } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import Navbar from '@/components/Navbar';
import AdminNavbar from '@/components/AdminNavbar';
import Footer from '@/components/Footer';


const ManageCategories = () => {
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [renameCategory, setRenameCategory] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/categories');
      const data = await response.json();
      setCategories(data);
    } catch (error) {
      toast.error('Failed to fetch categories.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleDeleteCategory = async () => {
    if (!selectedCategory) {
      toast.error('Please select a category to delete.');
      return;
    }
    try {
      const response = await fetch(`/api/categories/${selectedCategory}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete category');
      toast.success('Category deleted successfully!');
      setSelectedCategory('');
      fetchCategories();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleAddCategory = async () => {
    if (!newCategory) {
      toast.error('Please enter a category name.');
      return;
    }
    try {
      const response = await fetch('/api/categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ category: newCategory }),
      });
      if (!response.ok) throw new Error('Failed to add category');
      toast.success('Category added successfully!');
      setNewCategory('');
      fetchCategories();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleRenameCategory = async () => {
    if (!renameCategory || !selectedCategory) {
      toast.error('Please select a category and enter a new name.');
      return;
    }
    try {
      const response = await fetch(`/api/categories/${selectedCategory}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ category: renameCategory }),
      });
      if (!response.ok) throw new Error('Failed to rename category');
      toast.success('Category renamed successfully!');
      setRenameCategory('');
      fetchCategories();
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <div className="flex flex-col min-h-screen mt-16">
      <Navbar />
      <AdminNavbar />
      <main className="flex-grow py-16">
        <div className="max-w-6xl mx-auto px-6 py-8 rounded-lg shadow-lg border border-gray-300"> {/* Main container with border */}
          <h1 className="text-2xl md:text-3xl font-bold text-center text-[#335c67]">Manage Categories</h1>
          <hr className="my-4 border-[#e09f3e]" /> {/* Horizontal line with specified color */}

          {/* Add Category Section */}
          <div className="mb-6 p-4 rounded-lg shadow border border-gray-200 overflow-hidden">
            <h2 className="text-xl mb-4">Add Category</h2>
            <input
              type="text"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="Category Name"
              className="border p-2 rounded mb-2 w-full text-black"
            />
            <button onClick={handleAddCategory} className="bg-green-600 text-white p-2 rounded w-full">
              Add Category
            </button>
          </div>

          {/* Rename Category Section */}
          <div className="mb-6 p-4 rounded-lg shadow border border-gray-200 overflow-hidden">
            <h2 className="text-xl mb-4">Rename Category</h2>
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setRenameCategory('');
              }}
              className="border p-2 rounded mb-2 w-full text-black"
            >
              <option value="">Select a category</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>{cat.category}</option>
              ))}
            </select>
            <input
              type="text"
              value={renameCategory}
              onChange={(e) => setRenameCategory(e.target.value)}
              placeholder="New Category Name"
              className="border p-2 rounded mb-2 w-full text-black"
            />
            <button onClick={handleRenameCategory} className="bg-blue-600 text-white p-2 rounded w-full">
              Rename Category
            </button>
          </div>

          {/* Delete Category Section */}
          <div className="mb-6 p-4 rounded-lg shadow border border-gray-200 overflow-hidden">
            <h2 className="text-xl mb-4">Delete Category</h2>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="border p-2 rounded mb-2 w-full text-black"
            >
              <option value="">Select a category</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>{cat.category}</option>
              ))}
            </select>
            <button onClick={handleDeleteCategory} className="bg-red-600 text-white p-2 rounded w-full">
              Delete Category
            </button>
          </div>

          {/* Display Categories Section */}
          <div className="mb-6 p-4 rounded-lg shadow border border-gray-200 overflow-hidden">
            <h2 className="text-xl mb-4">Categories</h2>
            {loading ? (
              <Skeleton count={10} /> // Display skeletons during loading
            ) : (
              <ul className="space-y-2 mt-6">
                {categories.map((cat) => (
                  <li key={cat._id} className="flex flex-col md:flex-row items-start md:items-center gap-4 p-4 rounded-lg shadow border border-gray-200">{cat.category}</li>
                ))}
              </ul>
            )}
          </div>

        </div>
        <ToastContainer />
      </main>
      <Footer />
    </div>
  );
};

export default ManageCategories;
