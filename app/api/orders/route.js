import dbConnect from '@/utils/dbConnect';
import Order from '@/models/Order';
import Cart from '@/models/Cart';
import Product from '@/models/Product';
import Razorpay from 'razorpay';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export async function POST(req) {
  try {
    const { paymentId, shippingInfo } = await req.json();

    // Get user session
    const session = await getServerSession(authOptions);
    if (!session) {
      return new Response(
        JSON.stringify({ message: 'User not authenticated' }),
        { status: 401 }
      );
    }

    await dbConnect();

    // Validate shipping info and paymentId
    if (!paymentId || !shippingInfo || !shippingInfo.address || !shippingInfo.city || !shippingInfo.pin) {
      return new Response(
        JSON.stringify({ message: 'Invalid shipping information or payment ID' }),
        { status: 400 }
      );
    }

    // Fetch user's cart
    const cart = await Cart.findOne({ user: session.user.id }).populate('items.product');
    if (!cart || cart.items.length === 0) {
      return new Response(
        JSON.stringify({ message: 'Cart is empty' }),
        { status: 400 }
      );
    }

    // Verify payment with Razorpay
    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    const payment = await razorpay.payments.fetch(paymentId);
    if (!payment || payment.status !== 'captured') {
      return new Response(
        JSON.stringify({ message: 'Invalid or incomplete payment' }),
        { status: 400 }
      );
    }

    // Generate tracking number
    const generateTrackingNumber = () => {
      return `TN-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
    };

    const estimatedDeliveryDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(); // 7 days
    const trackingNumber = generateTrackingNumber();
  
    // Create new order from cart
    const newOrder = new Order({
      user: session.user.id,
      items: cart.items.map(item => ({
        product: item.product._id,
        quantity: item.quantity,
        originalPrice: item.originalPrice,
        discount: item.discount,
        finalPrice: item.finalPrice,
      })),
      totalAmount: cart.totalAmount,
      shippingInfo,
      paymentMethod: 'Razorpay',
      status: 'Pending',
      estimatedDeliveryDate,
      trackingNumber,
    });

    await newOrder.save();

    console.log('Order created successfully:', newOrder);

    return new Response(
      JSON.stringify({ message: 'Order placed successfully', order: newOrder }),
      { status: 200 }
    );
  } catch (error) {
    console.error('Error placing order:', error);
    return new Response(
      JSON.stringify({ message: `Error placing order: ${error.message}` }),
      { status: 500 }
    );
  }
}

export async function GET(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return new Response(JSON.stringify({ message: 'Not authenticated' }), { status: 401 });
    }

    await dbConnect();

    // If the user is an admin, fetch all orders; otherwise, fetch their own orders
    const filter = session.user.isAdmin ? {} : { user: session.user.id };
    const orders = await Order.find(filter).populate('items.product');

    if (!orders || orders.length === 0) {
      return new Response(JSON.stringify({ message: 'No orders found' }), { status: 404 });
    }

    return new Response(JSON.stringify(orders), { status: 200 });
  } catch (error) {
    console.error('Error fetching orders:', error);
    return new Response(
      JSON.stringify({ message: 'Failed to fetch orders', error: error.message }),
      { status: 500 }
    );
  }
}
