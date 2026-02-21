import mongoose from 'mongoose';

const otpSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
  },
  otp: {
    type: Number,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 120, // OTP will expire after 2 minutes
  },
});

export default mongoose.models.Otp || mongoose.model('Otp', otpSchema);