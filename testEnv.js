// testEnv.js
import dotenv from 'dotenv';
dotenv.config();

console.log('MongoDB URI in testEnv.js:', process.env.MONGODB_URI);
