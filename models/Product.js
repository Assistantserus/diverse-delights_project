import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  imageUrl: { type: String, required: true },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  isFeatured: { type: Boolean, default: false },
  stock: { type: Number, required: true, min: 0, default: 0 },
  discount: { type: Number, min: 0, max: 100, default: 0 }, // Discount field as a percentage (0 to 100)
}, { timestamps: true });

export default mongoose.models.Product || mongoose.model('Product', productSchema);
