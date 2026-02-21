import mongoose from 'mongoose';

const OrderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
        quantity: { type: Number, required: true, min: 1 },
        originalPrice: { type: Number, required: true }, // Price at the time of adding to cart
        discount: { type: Number, required: false, default: 0, min: 0, max: 100 }, // Discount specific to the cart item, must be between 0 and 100
        finalPrice: { type: Number, required: true }, // Price at the time of adding to cart
      },
    ],
    totalAmount: { type: Number, required: true, default: 0 }, // Total cart value
    shippingInfo: {
      address: { type: String, required: true },
      city: { type: String, required: true },
      pin: { type: String, required: true },
    },
    paymentMethod: { type: String, required: true },
    status: {
      type: String,
      enum: ['Pending', 'Processing', 'Shipped', 'Delivered'],
      default: 'Pending',
    },
    trackingNumber: { type: String, default: null },
    estimatedDeliveryDate: { type: Date, default: null },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.models.Order || mongoose.model('Order', OrderSchema);