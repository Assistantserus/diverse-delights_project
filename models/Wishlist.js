import mongoose from 'mongoose';

const wishlistSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true, // Ensures that each user has one wishlist
    },
    products: [{ 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'Product' 
    }],
  },
  { timestamps: true }
);

export default mongoose.models.Wishlist || mongoose.model('Wishlist', wishlistSchema);
