import mongoose from 'mongoose';

const cartItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  quantity: { type: Number, required: true, min: 1 },
  originalPrice: { type: Number, required: true }, // Price at the time of adding to cart
  discount: { type: Number, required: false, default: 0, min: 0, max: 100 }, // Discount specific to the cart item, must be between 0 and 100
  finalPrice: { type: Number, required: true }, // Price at the time of adding to cart
});

const cartSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  items: [cartItemSchema],
  totalAmount: { type: Number, required: true, default: 0 }, // Total cart value
}, { timestamps: true });

// Add the updateTotalAmount method to the cartSchema
cartSchema.methods.updateTotalAmount = function () {
  this.totalAmount = this.items.reduce((total, item) => {
    return total + item.finalPrice * item.quantity;
  }, 0);
  return this.totalAmount;
};

export default mongoose.models.Cart || mongoose.model('Cart', cartSchema);