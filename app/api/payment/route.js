import Razorpay from 'razorpay';
import { NextResponse } from 'next/server';

export async function POST(req) {
  if (req.method !== 'POST') {
    console.log('Invalid HTTP Method:', req.method);
    return NextResponse.json({ message: 'Method not allowed' }, { status: 405 });
  }

  try {
    const { amount } = await req.json();
    console.log('Received amount:', amount);

    // Validate amount
    if (!amount || typeof amount !== 'number' || amount < 1) {
      console.log('Validation failed for amount:', amount);
      return NextResponse.json({ message: 'Invalid amount' }, { status: 400 });
    }

    // Check environment variables
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      console.error('Missing Razorpay credentials');
      throw new Error('Razorpay keys are not set in the environment variables');
    }

    // Initialize Razorpay instance
    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    // Create a new Razorpay order
    const order = await razorpay.orders.create({
      amount: Math.round(amount * 100), // Convert to paise and round
      currency: 'INR',
      receipt: `receipt_${Date.now()}`,
    });

    console.log('Order created:', order);
    return NextResponse.json({
      id: order.id,
      currency: order.currency,
      amount: order.amount,
    });
  } catch (error) {
    console.error('Error in payment endpoint:', error);
    return NextResponse.json({
      message: 'Failed to create order',
      error: error.message,
    }, { status: 500 });
  }
}
