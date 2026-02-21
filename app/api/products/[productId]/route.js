import dbConnect from '@/utils/dbConnect';
import Product from '@/models/Product';
import mongoose from 'mongoose';

// Validate ObjectId
function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

// Function to fetch product details by Id
export async function GET(req, { params }) {
  const { productId } = params;

  if (!isValidObjectId(productId)) {
    return new Response(JSON.stringify({ message: "Invalid product Id" }), { status: 400 });
  }

  await dbConnect();

  try {
    const product = await Product.findById(productId);
    if (!product) {
      return new Response(JSON.stringify({ message: "Product not found" }), { status: 404 });
    }
    return new Response(JSON.stringify(product), { status: 200 });
  } catch (error) {
    console.error("Error fetching product:", error);
    return new Response(JSON.stringify({ message: "Failed to fetch product", error: error.message }), { status: 500 });
  }
}

// Function to delete a product by Id
export async function DELETE(req, { params }) {
  const { productId } = params;

  if (!isValidObjectId(productId)) {
    return new Response(JSON.stringify({ message: "Invalid product Id" }), { status: 400 });
  }

  await dbConnect();

  try {
    const deletedProduct = await Product.findByIdAndDelete(productId);
    if (!deletedProduct) {
      return new Response(JSON.stringify({ message: 'Product not found' }), { status: 404 });
    }
    return new Response(JSON.stringify({ message: 'Product deleted successfully' }), { status: 200 });
  } catch (error) {
    console.error("Error deleting product:", error);
    return new Response(JSON.stringify({ message: 'Failed to delete product', error: error.message }), { status: 500 });
  }
}

// Function to update product stock
export async function PATCH(req, { params }) {
  const { productId } = params;
  const { quantity, action } = await req.json();

  if (!isValidObjectId(productId)) {
    return new Response(JSON.stringify({ message: "Invalid product Id" }), { status: 400 });
  }

  if (typeof quantity !== 'number' || quantity <= 0) {
    return new Response(JSON.stringify({ message: 'Invalid quantity specified' }), { status: 400 });
  }

  await dbConnect();

  try {
    const product = await Product.findById(productId);
    if (!product) {
      return new Response(JSON.stringify({ message: 'Product not found' }), { status: 404 });
    }

    if (action === 'remove') {
      if (product.stock < quantity) {
        return new Response(JSON.stringify({ message: 'Not enough stock available' }), { status: 400 });
      }
      product.stock -= quantity;
    } else if (action === 'add') {
      product.stock += quantity;
    } else {
      return new Response(JSON.stringify({ message: 'Invalid action specified' }), { status: 400 });
    }

    if (product.stock < 0) {
      product.stock = 0;
    }

    await product.save();

    return new Response(JSON.stringify({ message: 'Product stock updated successfully', product }), { status: 200 });
  } catch (error) {
    console.error("Error updating product stock:", error);
    return new Response(JSON.stringify({ message: 'Failed to update stock', error: error.message }), { status: 500 });
  }
}


export async function PUT(req, { params }) {
  const { productId } = params;
  const updatedProductData = await req.json();

  try {
    await dbConnect();

    // Replace the product with the new data
    const updatedProduct = await Product.findByIdAndUpdate(
      productId,
      updatedProductData,
      { new: true, overwrite: true } // Overwrite ensures all fields are replaced
    );

    if (!updatedProduct) {
      return new Response(
        JSON.stringify({ message: "Product not found" }),
        { status: 404 }
      );
    }

    return new Response(JSON.stringify(updatedProduct), { status: 200 });
  } catch (error) {
    console.error("Error updating product:", error);
    return new Response(
      JSON.stringify({ message: "Failed to update product", error: error.message }),
      { status: 500 }
    );
  }
}
