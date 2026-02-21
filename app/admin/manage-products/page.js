"use client";

import { useEffect, useState } from "react";
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import Navbar from "@/components/Navbar";
import AdminNavbar from "@/components/AdminNavbar";
import Footer from "@/components/Footer";


export default function ManageProducts() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);

  // States for adding a product
  const [productName, setProductName] = useState("");
  const [productDescription, setProductDescription] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [productUrl, setProductUrl] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [productStock, setProductStock] = useState("");
  const [productDiscount, setProductDiscount] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);

  // States for updating a product
  const [updatedProductId, setUpdatedProductId] = useState("");
  const [updatedProductName, setUpdatedProductName] = useState("");
  const [updatedProductDescription, setUpdatedProductDescription] = useState("");
  const [selectedCategoryUpdate, setSelectedCategoryUpdate] = useState("");
  const [updatedProductUrl, setUpdatedProductUrl] = useState("");
  const [updatedProductPrice, setUpdatedProductPrice] = useState("");
  const [updatedProductStock, setUpdatedProductStock] = useState("");
  const [updatedProductDiscount, setUpdatedProductDiscount] = useState("");
  const [isFeaturedUpdate, setIsFeaturedUpdate] = useState(false);
  const [loading, setLoading] = useState(true);


  // State for deleting a product
  const [productToDelete, setProductToDelete] = useState("");

  useEffect(() => {
    fetchCategories();
    fetchProducts();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/categories");
      if (!response.ok) throw new Error("Failed to fetch categories");
      const data = await response.json();
      setCategories(data);
    } catch (error) {
      toast.error(error.message); 
    }
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/products");
      if (!response.ok) throw new Error("Failed to fetch products");
      const data = await response.json();
      setProducts(data);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = async () => {
    const newProduct = {
      name: productName,
      description: productDescription,
      price: productPrice,
      imageUrl: productUrl,
      stock: productStock,
      discount: productDiscount,
      category: selectedCategory,
      isFeatured,
    };

    try {
      const response = await fetch("/api/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newProduct),
      });

      if (!response.ok) throw new Error("Failed to add product");

      const addedProduct = await response.json();
      setProducts([...products, addedProduct]);
      toast.success("Product added successfully!");
      clearAddFields();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const clearAddFields = () => {
    setProductName("");
    setProductDescription("");
    setSelectedCategory("");
    setProductUrl("");
    setProductPrice("");
    setProductStock("");
    setProductDiscount("");
    setIsFeatured(false);
  };

  const handleUpdateProduct = async () => {
    const updatedProduct = {
      name: updatedProductName,
      description: updatedProductDescription,
      price: updatedProductPrice,
      imageUrl: updatedProductUrl,
      stock: updatedProductStock,
      discount: updatedProductDiscount,
      category: selectedCategoryUpdate,
      isFeatured: isFeaturedUpdate,
    };

    try {
      const response = await fetch(`/api/products/${updatedProductId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updatedProduct),
      });

      if (!response.ok) throw new Error("Failed to update product");

      fetchProducts();
      toast.success("Product updated successfully!");
      clearUpdateFields();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const clearUpdateFields = () => {
    setUpdatedProductId("");
    setUpdatedProductName("");
    setUpdatedProductDescription("");
    setSelectedCategoryUpdate("");
    setUpdatedProductUrl("");
    setUpdatedProductPrice("");
    setUpdatedProductStock("");
    setUpdatedProductDiscount("");
    setIsFeaturedUpdate(false);
  };

  const handleDeleteProduct = async () => {
    try {
      const response = await fetch(`/api/products/${productToDelete}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete product");

      setProducts(products.filter((prod) => prod._id !== productToDelete));
      toast.success("Product deleted successfully!");
      setProductToDelete("");
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <div className="flex flex-col min-h-screen mt-16">
      <Navbar />
      <AdminNavbar />
      <main className="flex-grow py-16">
        <div className="max-w-6xl mx-auto px-6 py-8 rounded-lg shadow-lg border border-gray-300">
          <h1 className="text-2xl md:text-3xl font-bold text-center text-[#335c67]">Manage Products</h1>
          <hr className="my-4 border-[#e09f3e]" />
          {/* Add Product Section */}
          <div className="mb-6 p-4 rounded-lg shadow border border-gray-200 overflow-hidden">
            <h2 className="text-xl mb-4">Add Product</h2>
            <input
              type="text"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              placeholder="Product Name"
              className="border p-2 rounded mb-2 w-full text-black"
            />
            <textarea
              value={productDescription}
              onChange={(e) => setProductDescription(e.target.value)}
              placeholder="Product Description"
              className="border p-2 rounded mb-2 w-full text-black"
            />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="border text-black p-2 rounded mb-2 w-full"
            >
              <option value="">Select Category</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.category}
                </option>
              ))}
            </select>
            <input
              type="url"
              value={productUrl}
              onChange={(e) => setProductUrl(e.target.value)}
              placeholder="Product Image URL"
              className="border p-2 rounded mb-2 w-full text-black"
            />
            <input
              type="number"
              value={productPrice}
              onChange={(e) => setProductPrice(e.target.value)}
              placeholder="Product Price"
              className="border p-2 rounded mb-2 w-full text-black"
            />
            <input
              type="number"
              value={productStock}
              onChange={(e) => setProductStock(e.target.value)}
              placeholder="Stock Quantity"
              className="border p-2 rounded mb-2 w-full text-black"
            />
            <input
              type="number"
              value={productDiscount}
              onChange={(e) => setProductDiscount(e.target.value)}
              placeholder="Discount Percentage"
              className="border p-2 rounded mb-2 w-full text-black"
            />
            <label className="flex items-center mb-2">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
              />
              Featured
            </label>
            <button
              onClick={handleAddProduct}
              className="bg-green-600 text-white p-2 rounded w-full"
            >
              Add Product
            </button>
          </div>

          {/* Update Product Section */}
          <div className="mb-6 p-4 rounded-lg shadow border border-gray-200 overflow-hidden">
            <h2 className="text-xl mb-4">Update Product</h2>
            <select
              value={updatedProductId}
              onChange={(e) => setUpdatedProductId(e.target.value)}
              className="border p-2 rounded mb-2 w-full text-black"
            >
              <option value="">Select a product to update</option>
              {products.map((prod) => (
                <option key={prod._id} value={prod._id}>
                  {prod.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={updatedProductName}
              onChange={(e) => setUpdatedProductName(e.target.value)}
              placeholder="Updated Product Name"
              className="border p-2 rounded mb-2 w-full text-black"
            />
            <textarea
              value={updatedProductDescription}
              onChange={(e) => setUpdatedProductDescription(e.target.value)}
              placeholder="Updated Product Description"
              className="border p-2 rounded mb-2 w-full text-black"
            />
            <select
              value={selectedCategoryUpdate}
              onChange={(e) => setSelectedCategoryUpdate(e.target.value)}
              className="border p-2 rounded mb-2 w-full text-black"
            >
              <option value="">Select Updated Category</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.category}
                </option>
              ))}
            </select>
            <input
              type="url"
              value={updatedProductUrl}
              onChange={(e) => setUpdatedProductUrl(e.target.value)}
              placeholder="Updated Image URL"
              className="border p-2 rounded mb-2 w-full text-black"
            />
            <input
              type="number"
              value={updatedProductPrice}
              onChange={(e) => setUpdatedProductPrice(e.target.value)}
              placeholder="Updated Price"
              className="border p-2 rounded mb-2 w-full text-black"
            />
            <input
              type="number"
              value={updatedProductStock}
              onChange={(e) => setUpdatedProductStock(e.target.value)}
              placeholder="Updated Stock Quantity"
              className="border p-2 rounded mb-2 w-full text-black"
            />
            <input
              type="number"
              value={updatedProductDiscount}
              onChange={(e) => setUpdatedProductDiscount(e.target.value)}
              placeholder="Updated Discount Percentage"
              className="border p-2 rounded mb-2 w-full text-black"
            />
            <label className="flex items-center mb-2">
              <input
                type="checkbox"
                checked={isFeaturedUpdate}
                onChange={(e) => setIsFeaturedUpdate(e.target.checked)}
              />
              Featured
            </label>
            <button
              onClick={handleUpdateProduct}
              className="bg-blue-600 text-white p-2 rounded w-full"
            >
              Update Product
            </button>
          </div>

          {/* Delete Product Section */}
          <div className="mb-6 p-4 rounded-lg shadow border border-gray-200 overflow-hidden">
            <h2 className="text-xl mb-4">Delete Product</h2>
            <select
              value={productToDelete}
              onChange={(e) => setProductToDelete(e.target.value)}
              className="border p-2 rounded mb-2 w-full text-black"
            >
              <option value="">Select a product to delete</option>
              {products.map((prod) => (
                <option key={prod._id} value={prod._id}>
                  {prod.name}
                </option>
              ))}
            </select>
            <button
              onClick={handleDeleteProduct}
              className="bg-red-600 text-white p-2 rounded w-full"
            >
              Delete Product
            </button>
          </div>

          {/* Product List */}
          <div className="p-4 rounded-lg shadow border border-gray-200 overflow-hidden">
            <h2 className="text-xl mb-4">Products</h2>
            {loading ? (
              <Skeleton count={10} /> // Display skeletons during loading
            ) : products.length > 0 ? (
              <ul className="space-y-2 mt-6">
                {products.map((product) => {
                  const discountAmount = (product.price * product.discount) / 100;
                  const finalPrice = product.price - discountAmount;

                  const categoryName = categories.find(cat => cat._id === product.category)?.category || 'Unknown Category';

                  return (
                    <li key={product._id} className="flex flex-col md:flex-row items-start md:items-center gap-4 p-4 rounded-lg shadow border border-gray-200">
                      <div className="w-16 h-16 bg-gray-200 rounded-lg overflow-hidden">
                        <img
                          src={product.imageUrl || '/default-image.jpg'}
                          alt={product.name || 'Unknown Product'}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="flex-grow">
                        <p className="text-gray-700 font-medium text-lg">{product.name || 'Unknown Product'}</p>
                        <p className="text-sm text-gray-500">Quantity: {product.stock}</p>
                        <p className="text-sm text-gray-500">Discount: {product.discount}%</p>
                        <p className="text-sm text-gray-500">Category: {categoryName}</p>
                        <p className="text-sm text-gray-500">Featured: {product.isFeatured ? "Yes" : "No"}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-gray-800 font-semibold">Price before discount: ₹{(product.price).toFixed(2)}</p>
                        <p className="text-gray-800 font-semibold">
                          Price after discount: ₹{finalPrice.toFixed(2)}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-center text-lg text-gray-700">
                No products available yet. <br />
                <span className="text-[#e09f3e] font-medium">
                  Please add new products to get started!
                </span>
              </p>
            )}
          </div>
        </div>
        <ToastContainer />
      </main>
      <Footer />
    </div>
  );
}









