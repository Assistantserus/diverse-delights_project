import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import dbConnect from '@/utils/dbConnect';
import Cart from '@/models/Cart';
import Product from '@/models/Product';

export async function GET(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return new Response(
        JSON.stringify({ message: 'User not authenticated' }),
        { status: 401 }
      );
    }

    await dbConnect();

    const cart = await Cart.findOne({ user: session.user.id }).populate('items.product');
    if (!cart) {
      return new Response(
        JSON.stringify({ message: 'Cart not found' }),
        { status: 404 }
      );
    }

    return new Response(
      JSON.stringify({ cart }),
      { status: 200 }
    );
  } catch (error) {
    console.error('Error fetching cart:', error);
    return new Response(
      JSON.stringify({ message: 'Error fetching cart' }),
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    let parsedBody;
    try {
      parsedBody = await req.json();
    } catch (error) {
      console.error('Error parsing request body:', error);
      return new Response(
        JSON.stringify({ message: 'Invalid request body' }),
        { status: 400 }
      );
    }

    const { userId, productId, actionType, quantity = 1 } = parsedBody;

    if (!userId || !productId || !actionType) {
      console.error('Missing required fields:', { userId, productId, actionType });
      return new Response(
        JSON.stringify({ message: 'Missing required fields' }),
        { status: 400 }
      );
    }

    const session = await getServerSession(authOptions);
    if (!session || session.user.id !== userId) {
      return new Response(
        JSON.stringify({ message: 'User not authenticated' }),
        { status: 401 }
      );
    }

    await dbConnect();

    const product = await Product.findById(productId);
    if (!product) {
      return new Response(
        JSON.stringify({ message: 'Product not found' }),
        { status: 404 }
      );
    }

    let cart = await Cart.findOne({ user: userId });
    if (!cart) {
      cart = new Cart({ user: userId, items: [] });
      await cart.save();
    }

    if (actionType === 'add') {
      if (quantity > product.stock) {
        return new Response(
          JSON.stringify({ message: 'Not enough stock available' }),
          { status: 400 }
        );
      }

      const existingItem = cart.items.find(item => item.product.toString() === productId);
      if (existingItem) {
        existingItem.quantity += quantity;
      } else {
        cart.items.push({
          product: productId,
          quantity,
          originalPrice: product.price,
          discount: product.discount,
          finalPrice: (product.price-((product.price*product.discount)/100)).toFixed(2),
        });
      }
      const stockResponse = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/products/${productId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'remove', quantity }),
      });

      if (!stockResponse.ok) {
        const error = await stockResponse.json();
        console.error('Failed to update product stock:', error);
        return new Response(
          JSON.stringify({ message: 'Failed to update product stock' }),
          { status: 500 }
        );
      }

      // Recalculate the totalAmount
      cart.totalAmount = cart.items.reduce((sum, item) => sum + (item.finalPrice * item.quantity), 0);
    } else if (actionType === 'remove') {
      const itemIndex = cart.items.findIndex(item => item.product.toString() === productId);
      if (itemIndex === -1) {
        return new Response(
          JSON.stringify({ message: 'Item not found in cart' }),
          { status: 404 }
        );
      }

      const item = cart.items[itemIndex];
      const removedQuantity = item.quantity;

      const stockResponse = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/products/${productId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'add', quantity: removedQuantity }),
      });

      if (!stockResponse.ok) {
        const error = await stockResponse.json();
        console.error('Failed to update product stock on removal:', error);
        return new Response(
          JSON.stringify({ message: 'Failed to update product stock' }),
          { status: 500 }
        );
      }

      cart.items.splice(itemIndex, 1);

      // Recalculate the totalAmount
      cart.totalAmount = cart.items.reduce((sum, item) => sum + (item.finalPrice * item.quantity), 0);
    } else {
      return new Response(
        JSON.stringify({ message: 'Invalid action type' }),
        { status: 400 }
      );
    }

    await cart.save();

    return new Response(
      JSON.stringify({ message: 'Cart updated successfully', cart }),
      { status: 200 }
    );

  } catch (error) {
    console.error('Error updating cart:', error);
    return new Response(
      JSON.stringify({ message: 'Error updating cart' }),
      { status: 500 }
    );
  }
}

export async function DELETE(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return new Response(
        JSON.stringify({ message: 'User not authenticated' }),
        { status: 401 }
      );
    }

    await dbConnect();

    const cart = await Cart.findOneAndDelete({ user: session.user.id });

    if (!cart) {
      return new Response(
        JSON.stringify({ message: 'Cart not found' }),
        { status: 404 }
      );
    }

    return new Response(
      JSON.stringify({ message: 'Cart cleared successfully' }),
      { status: 200 }
    );

  } catch (error) {
    console.error('Error clearing cart:', error);
    return new Response(
      JSON.stringify({ message: 'Error clearing cart' }),
      { status: 500 }
    );
  }
}







