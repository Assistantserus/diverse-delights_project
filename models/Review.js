import mongoose from 'mongoose';

const ReviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  rating: { type: Number, default: 0 },
  comment: { type: String, required: true  },
}, { timestamps: true });

export default mongoose.models.Review || mongoose.model('Review', ReviewSchema);