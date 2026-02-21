import 'dotenv/config';
import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
    throw new Error('MongoDB URI is not defined in environment variables');
}

let cachedConnection = global.mongoose;

if (!cachedConnection) {
    cachedConnection = global.mongoose = { conn: null, promise: null };
}

export default async function dbConnect() {
    if (cachedConnection.conn) {
        return cachedConnection.conn; // Use existing connection
    }

    if (!cachedConnection.promise) {
        cachedConnection.promise = mongoose.connect(MONGODB_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        }).then((mongooseInstance) => {
            console.log('MongoDB connected');
            return mongooseInstance;
        }).catch((error) => {
            console.error('MongoDB connection error:', error);
            throw new Error('Database connection error');
        });
    }
    
    cachedConnection.conn = await cachedConnection.promise;
    return cachedConnection.conn;
}
