import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },
  contactNumber: {
    type: String,
    required: true,
  },
  firstName: {
    type: String,
    required: true,
  },
  lastName: {
    type: String,
    required: true,
  },
  passwordHash: {
    type: String,
    required: true,
  },
  isAdmin: {
    type: Boolean,
    default: false, // New users are not admins by default
  },
}, { timestamps: true }); // Automatically adds createdAt and updatedAt fields

// Check if the model already exists
const User = mongoose.models.User || mongoose.model('User', userSchema); // Create the model here

export default User;