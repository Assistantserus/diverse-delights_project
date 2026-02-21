import dbConnect from '@/utils/dbConnect';
import Wishlist from '@/models/Wishlist';
import Product from '@/models/Product';

// POST: Add product to wishlist
export async function POST(req) {
  try {
    const { userId, productId } = await req.json();

    if (!userId || !productId) {
      return new Response(
        JSON.stringify({ message: "User ID and Product ID are required" }),
        { status: 400 }
      );
    }

    await dbConnect();

    // Check if the product exists
    const product = await Product.findById(productId);
    if (!product) {
      return new Response(
        JSON.stringify({ message: "Product not found" }),
        { status: 404 }
      );
    }

    let wishlist = await Wishlist.findOne({ user: userId });

    if (!wishlist) {
      wishlist = new Wishlist({ user: userId, products: [] });
    }

    // Check if the product is already in the wishlist
    if (wishlist.products.includes(productId)) {
      return new Response(
        JSON.stringify({ message: "Item already exists in wishlist" }),
        { status: 200 }
      );
    }

    // Add product to wishlist
    wishlist.products.push(productId);
    await wishlist.save();

    return new Response(
      JSON.stringify({ message: "Item added to wishlist successfully" }),
      { status: 200 }
    );
  } catch (error) {
    console.error("Error adding to wishlist:", error);
    return new Response(
      JSON.stringify({ message: "Error adding to wishlist" }),
      { status: 500 }
    );
  }
}



// GET: Fetch wishlist
export async function GET(req) {
  const { searchParams } = new URL(req.url, `http://${req.headers.host}`);
  const userId = searchParams.get("userId");

  if (!userId) {
    return new Response(
      JSON.stringify({ message: "User ID is required", products: [] }),
      { status: 400 }
    );
  }

  await dbConnect();

  try {
    const wishlist = await Wishlist.findOne({ user: userId }).populate("products");
    if (!wishlist) {
      return new Response(
        JSON.stringify({ message: "Wishlist not found", products: [] }),
        { status: 404 }
      );
    }

    return new Response(
      JSON.stringify({
        message: "Wishlist fetched successfully",
        products: wishlist.products || [],
      }),
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching wishlist:", error);
    return new Response(
      JSON.stringify({ message: "Error fetching wishlist", products: [] }),
      { status: 500 }
    );
  }
}



// DELETE: Remove product from wishlist
export async function DELETE(req) {
  try {
    const { userId, productId } = await req.json();

    if (!userId || !productId) {
      return new Response(
        JSON.stringify({ message: "User ID and Product ID are required" }),
        { status: 400 }
      );
    }

    await dbConnect();

    const wishlist = await Wishlist.findOne({ user: userId });

    if (!wishlist) {
      return new Response(
        JSON.stringify({ message: "Wishlist not found" }),
        { status: 404 }
      );
    }

    const productIndex = wishlist.products.indexOf(productId);

    if (productIndex === -1) {
      return new Response(
        JSON.stringify({ message: "Product not found in wishlist" }),
        { status: 404 }
      );
    }

    wishlist.products.splice(productIndex, 1);
    await wishlist.save();

    return new Response(
      JSON.stringify({ message: "Product removed from wishlist" }),
      { status: 200 }
    );
  } catch (error) {
    console.error("Error removing product from wishlist:", error);
    return new Response(
      JSON.stringify({ message: "Error removing product from wishlist" }),
      { status: 500 }
    );
  }
}
